import gsap from "gsap";
import L from "leaflet";
import { engine, fmt } from "../core/engine";
import { getUniqueAvatar } from "./avatarStudio";
import { RMPA_GEO } from "../data/rmpa_geojson";
import type { PedidoComunidade } from "../types/game";

type MapLayerMode = "dominio" | "calor" | "fluxo";

const mapState = {
  camada: "dominio" as MapLayerMode,
  mostrarBairros: true,
  mostrarMunicipios: true,
  activeCommunityPin: null as PedidoComunidade | null,
  inspectorMode: "territory" as "territory" | "community" | "community_view",
  lMap: null as L.Map | null,
  tileLayer: null as L.TileLayer | null,
  munLayer: null as L.LayerGroup | null,
  bairrosLayer: null as L.LayerGroup | null,
  nodesLayer: null as L.LayerGroup | null,
  communityLayer: null as L.LayerGroup | null
};

const AXIS_BOUNDS: Record<string, { center: [number, number]; zoom: number }> = {
  rmpa:   { center: [-29.875, -51.135], zoom: 10 },
  sinos:  { center: [-29.755, -51.142], zoom: 12 },
  canoas: { center: [-29.910, -51.115], zoom: 12 },
  poa:    { center: [-30.020, -51.168], zoom: 12 }
};

function isDarkTheme(): boolean {
  return document.documentElement.getAttribute("data-theme") === "dark";
}

function getMunicipioColor(munId: string): { fill: string; stroke: string; fillOpacity: number } {
  const s = engine.state;
  const ters = s.territorios.filter(t => t.municipioId === munId);
  if (ters.length === 0) return { fill: "#94a3b8", stroke: "#64748b", fillOpacity: 0.12 };

  if (mapState.camada === "dominio") {
    const anyOwned = ters.some(t => t.owned);
    const anyRival = ters.some(t => !t.owned && t.rival);
    if (anyOwned) return { fill: "#188038", stroke: "#137333", fillOpacity: 0.24 };
    if (anyRival) return { fill: "#B3261E", stroke: "#8C1D18", fillOpacity: 0.20 };
    return { fill: "#E37400", stroke: "#B06000", fillOpacity: 0.18 };
  }

  if (mapState.camada === "calor") {
    const maxCalor = Math.max(...ters.map(t => Math.min(100, Math.round(typeof t.calorLocal === "number" ? t.calorLocal : t.calor))));
    if (maxCalor >= 55) return { fill: "#B3261E", stroke: "#8C1D18", fillOpacity: 0.30 };
    if (maxCalor >= 30) return { fill: "#E37400", stroke: "#B06000", fillOpacity: 0.22 };
    return { fill: "#188038", stroke: "#137333", fillOpacity: 0.20 };
  }

  const totalVol = ters.reduce((a, t) => a + t.baseVol, 0);
  if (totalVol >= 6000) return { fill: "#0B57D0", stroke: "#0842A0", fillOpacity: 0.28 };
  if (totalVol >= 2500) return { fill: "#1A73E8", stroke: "#1557B0", fillOpacity: 0.20 };
  return { fill: "#4285F4", stroke: "#1A73E8", fillOpacity: 0.14 };
}

function initLeafletMap(): boolean {
  const container = document.getElementById("rmpa-leaflet-map");
  if (!container) return false;
  if (mapState.lMap) {
    setTimeout(() => mapState.lMap?.invalidateSize(), 60);
    return true;
  }

  const fallbackSvg = document.getElementById("rmpa-svg-fallback");
  if (fallbackSvg) fallbackSvg.style.display = "none";
  container.style.display = "block";

  mapState.lMap = L.map(container, {
    center: AXIS_BOUNDS.rmpa.center,
    zoom: AXIS_BOUNDS.rmpa.zoom,
    zoomControl: false
  });

  mapState.tileLayer = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> • IBGE RMPA',
    maxZoom: 18,
    minZoom: 9
  }).addTo(mapState.lMap);

  mapState.munLayer = L.layerGroup().addTo(mapState.lMap);
  mapState.bairrosLayer = L.layerGroup().addTo(mapState.lMap);
  mapState.nodesLayer = L.layerGroup().addTo(mapState.lMap);
  mapState.communityLayer = L.layerGroup().addTo(mapState.lMap);

  setTimeout(() => mapState.lMap?.invalidateSize(), 120);
  return true;
}

function renderLeafletLayers(): void {
  const s = engine.state;
  if (!mapState.lMap || !mapState.munLayer || !mapState.bairrosLayer || !mapState.nodesLayer || !mapState.communityLayer) return;

  mapState.munLayer.clearLayers();
  mapState.bairrosLayer.clearLayers();
  mapState.nodesLayer.clearLayers();
  mapState.communityLayer.clearLayers();

  const activeComm = mapState.activeCommunityPin || s.pedidoComunitarioAtual;

  if (mapState.mostrarMunicipios && RMPA_GEO.municipios) {
    L.geoJSON(RMPA_GEO.municipios, {
      style: (feature) => {
        const props = (feature?.properties || {}) as { id: string; main: boolean };
        const c = getMunicipioColor(props.id);
        const isCommMun = activeComm && activeComm.municipioId === props.id;
        return {
          color: isCommMun ? activeComm.cor : c.stroke,
          weight: isCommMun ? 3 : props.main ? 2 : 1.1,
          dashArray: props.main ? undefined : "4 4",
          fillColor: c.fill,
          fillOpacity: props.main ? c.fillOpacity : 0.06
        };
      },
      onEachFeature: (feature, layer) => {
        const props = (feature.properties || {}) as { id: string; nome: string };
        const ters = s.territorios.filter(t => t.municipioId === props.id);
        const sub = ters.length > 0
          ? ters.map(t => `${t.owned ? "✅" : t.rival ? "⚔️" : "📍"} ${t.nome}`).join("<br>")
          : "Município da RMPA";
        layer.bindTooltip(`<strong>${props.nome}</strong><div style="font-size:11px;margin-top:2px;">${sub}</div>`, {
          sticky: true,
          direction: "top",
          className: "m3-map-tooltip"
        });
        if (ters.length > 0) {
          layer.on("click", () => selecionarTerritorio(ters[0].id));
        }
      }
    }).addTo(mapState.munLayer);
  }

  if (mapState.mostrarBairros && RMPA_GEO.bairros) {
    L.geoJSON(RMPA_GEO.bairros, {
      style: (feature) => {
        const p = (feature?.properties || {}) as { nome: string; municipioId: string };
        const isTargetBairro = activeComm &&
          activeComm.municipioId === p.municipioId &&
          p.nome.toLowerCase().includes((activeComm.bairro || "").toLowerCase());
        return {
          color: isTargetBairro ? activeComm.cor : isDarkTheme() ? "rgba(180,205,255,0.45)" : "rgba(11,87,208,0.42)",
          weight: isTargetBairro ? 3 : 1,
          dashArray: isTargetBairro ? undefined : "3 3",
          fillColor: isTargetBairro ? activeComm.cor : "transparent",
          fillOpacity: isTargetBairro ? 0.28 : 0.01
        };
      },
      onEachFeature: (feature, layer) => {
        const p = (feature.properties || {}) as { nome: string; municipio: string; municipioId: string };
        layer.bindTooltip(`<strong>Bairro ${p.nome}</strong><br><span style="font-size:11px;opacity:0.85;">${p.municipio}</span>`, {
          sticky: true,
          direction: "top",
          className: "m3-map-tooltip"
        });
        layer.on("mouseover", () => {
          (layer as L.Path).setStyle({ weight: 2.2, fillOpacity: 0.16, fillColor: "#0B57D0" });
        });
        layer.on("mouseout", () => {
          const isTargetBairro = activeComm &&
            activeComm.municipioId === p.municipioId &&
            p.nome.toLowerCase().includes((activeComm.bairro || "").toLowerCase());
          (layer as L.Path).setStyle({
            weight: isTargetBairro ? 3 : 1,
            fillOpacity: isTargetBairro ? 0.28 : 0.01,
            fillColor: isTargetBairro ? activeComm.cor : "transparent"
          });
        });
      }
    }).addTo(mapState.bairrosLayer);
  }

  s.territorios.forEach(t => {
    const isSelected = mapState.inspectorMode === "territory" && s.selectedNodeId === t.id;
    let bg = "#E37400";
    let badgeTxt = `T${t.tier}`;

    if (mapState.camada === "dominio") {
      if (t.owned) {
        bg = "#188038";
        badgeTxt = t.pos ? "POS 4G" : "ATIVO";
      } else if (t.rival) {
        bg = "#B3261E";
        badgeTxt = "RIVAL";
      }
    } else if (mapState.camada === "calor") {
      const calorLocal = Math.min(100, Math.round(typeof t.calorLocal === "number" ? t.calorLocal : t.calor));
      bg = calorLocal >= 55 ? "#B3261E" : calorLocal >= 30 ? "#E37400" : "#188038";
      badgeTxt = `${calorLocal}% 🔥`;
    } else {
      bg = t.owned ? "#0B57D0" : "#5F6368";
      badgeTxt = `R$${(t.baseVol / 1000).toFixed(1)}k`;
    }

    const icon = L.divIcon({
      html: `
        <div class="m3-map-pin ${isSelected ? "selected" : ""}" style="--pin-color:${bg}">
          <div class="m3-pin-dot">${t.tier}</div>
          <div class="m3-pin-label">
            <span class="m3-pin-city">${t.cidade}</span>
            <span class="m3-pin-sub" style="color:${bg}">${t.bairro} • ${badgeTxt}</span>
          </div>
        </div>
      `,
      className: "m3-divicon-reset",
      iconSize: [160, 36],
      iconAnchor: [16, 18]
    });

    const marker = L.marker([t.lat, t.lng], { icon, zIndexOffset: isSelected ? 500 : 100 });
    marker.on("click", () => selecionarTerritorio(t.id));
    marker.addTo(mapState.nodesLayer!);
  });

  if (activeComm && activeComm.lat && activeComm.lng) {
    L.circle([activeComm.lat, activeComm.lng], {
      radius: 520,
      color: activeComm.cor || "#B3261E",
      weight: 2,
      fillColor: activeComm.cor || "#B3261E",
      fillOpacity: 0.16,
      dashArray: "6 4"
    }).addTo(mapState.communityLayer);

    const commIcon = L.divIcon({
      html: `
        <div class="m3-community-pin" style="--comm-color:${activeComm.cor || "#B3261E"}">
          <div class="m3-comm-pulse"></div>
          <div class="m3-comm-avatar"><img src="${activeComm.avatar}" alt="${activeComm.lider}" /></div>
          <div class="m3-comm-tag">
            <strong>📍 ${activeComm.local.split("—")[0].trim()}</strong>
            <span>Bairro ${activeComm.bairro} • ${activeComm.municipio}</span>
          </div>
        </div>
      `,
      className: "m3-divicon-reset",
      iconSize: [230, 56],
      iconAnchor: [24, 28]
    });

    const cm = L.marker([activeComm.lat, activeComm.lng], { icon: commIcon, zIndexOffset: 900 });
    cm.on("click", () => {
      mapState.activeCommunityPin = activeComm;
      mapState.inspectorMode = "community";
      renderInspectorMapa();
    });
    cm.addTo(mapState.communityLayer);
  }
}

export function setMapLayer(camada: MapLayerMode, btn?: HTMLElement): void {
  mapState.camada = camada;
  document.querySelectorAll("[data-map-layer]").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderMapa();
}

export function toggleMapOverlay(tipo: "bairros" | "municipios", btn?: HTMLElement): void {
  if (tipo === "bairros") {
    mapState.mostrarBairros = !mapState.mostrarBairros;
    btn?.classList.toggle("active", mapState.mostrarBairros);
  } else {
    mapState.mostrarMunicipios = !mapState.mostrarMunicipios;
    btn?.classList.toggle("active", mapState.mostrarMunicipios);
  }
  renderMapa();
}

export function focusMapAxis(eixo: string): void {
  const b = AXIS_BOUNDS[eixo] || AXIS_BOUNDS.rmpa;
  mapState.lMap?.flyTo(b.center, b.zoom, { duration: 0.85 });
}

export function zoomMap(dir: "in" | "out"): void {
  if (dir === "in") mapState.lMap?.zoomIn();
  else mapState.lMap?.zoomOut();
}

export function selecionarTerritorio(id: string): void {
  engine.state.selectedNodeId = id;
  mapState.inspectorMode = "territory";
  renderMapa();
  const t = engine.state.territorios.find(x => x.id === id);
  if (t && mapState.lMap) {
    mapState.lMap.flyTo([t.lat, t.lng], Math.max(mapState.lMap.getZoom(), 12), { duration: 0.7 });
  }
}

export function focarPedidoNoMapa(pedido: PedidoComunidade | null, somenteVisualizacao = false, switchTabFn?: (tab: string) => void): void {
  if (!pedido) return;
  mapState.activeCommunityPin = pedido;
  mapState.inspectorMode = somenteVisualizacao ? "community_view" : "community";
  mapState.mostrarBairros = true;
  mapState.mostrarMunicipios = true;

  document.getElementById("chip-toggle-bairros")?.classList.add("active");
  if (switchTabFn) switchTabFn("mapa");

  setTimeout(() => {
    mapState.lMap?.invalidateSize();
    mapState.lMap?.flyTo([pedido.lat, pedido.lng], 14, { duration: 1.05 });
    renderMapa();
  }, 80);
}

export function limparPinComunitarioMapa(): void {
  mapState.activeCommunityPin = null;
  mapState.inspectorMode = "territory";
  renderMapa();
}

export function atualizarTemaMapa(): void {
  renderLeafletLayers();
}

export function renderInspectorMapa(): void {
  const s = engine.state;
  const insp = document.getElementById("node-inspector");
  if (!insp) return;

  if ((mapState.inspectorMode === "community" || mapState.inspectorMode === "community_view") && mapState.activeCommunityPin) {
    const p = mapState.activeCommunityPin;
    const isPending = s.pedidoComunitarioAtual && s.pedidoComunitarioAtual.id === p.id;
    const custoParcial = Math.round((p.custo || 0) * 0.5);
    const podeFull = s.caixaVivo >= p.custo || s.saldoLimpo >= p.custo;
    const podeParcial = s.caixaVivo >= custoParcial || s.saldoLimpo >= custoParcial;
    const foraDoTerritorio = !s.territorios.some(t => t.owned && t.municipioId === p.municipioId);

    insp.innerHTML = `
      <div class="m3-comm-inspector">
        <div class="m3-comm-banner" style="--comm-color:${p.cor || "#B3261E"}">
          <span class="m3-chip-solid" style="background:${p.cor || "#B3261E"}">${p.badge || "COMUNIDADE"}</span>
          <button class="m3-icon-btn-sm" onclick="VE.limparPinComunitarioMapa()" title="Voltar para Pontos">✕</button>
        </div>

        <div class="m3-comm-hero">
          <div class="m3-avatar-lg"><img src="${p.avatar}" alt="${p.lider}" /></div>
          <div>
            <h3 class="m3-title-md">${p.titulo}</h3>
            <div class="m3-body-sm m3-muted">${p.lider}</div>
          </div>
        </div>

        <div class="m3-location-card">
          <div class="m3-loc-row">
            <span class="material-symbols-rounded">location_on</span>
            <div>
              <strong>${p.local}</strong>
              <div class="m3-body-xs m3-muted">Bairro <strong>${p.bairro}</strong> • ${p.municipio}</div>
              <div class="m3-body-xs m3-muted">${p.endereco || ""}</div>
              <div class="m3-mono-xs">GPS: ${Number(p.lat).toFixed(4)}, ${Number(p.lng).toFixed(4)}</div>
            </div>
          </div>
        </div>

        <p class="m3-body-sm m3-surface-note" style="white-space:pre-line;">${p.falaNarrada || p.descricao}</p>

        ${p.tags && p.tags.length > 0 ? `
          <div style="display:flex; flex-wrap:wrap; gap:5px;">
            ${p.tags.slice(0, 5).map(tag => `<span class="m3-chip-tonal" style="font-family:'Roboto Mono',monospace; font-size:0.68rem;">${tag}</span>`).join("")}
          </div>
        ` : ""}

        ${isPending && foraDoTerritorio ? `
          <div class="m3-warning-box" style="font-size:0.74rem;">
            <span class="material-symbols-rounded">warning</span>
            <span><strong>FORA DO SEU TERRITÓRIO (${p.municipio}):</strong> Ajudar aqui gera pontos na Comunidade, mas chama atenção do concorrente e tira <strong>-10</strong> (ou -5) pontos no <strong>Conselho de Bancas</strong>!</span>
          </div>
        ` : ""}

        ${isPending ? `
          <button class="m3-btn-tonal-sm" style="width:100%; justify-content:center;" onclick="VE.abrirPedidoComunitarioAnimado(false)">
            <span class="material-symbols-rounded">movie</span>
            <span>Rever Pedido Animado &amp; Narrado</span>
          </button>
          <div class="m3-action-stack">
            <button class="m3-btn-filled m3-btn-success" ${podeFull ? "" : "disabled"} onclick="VE.responderPedidoComunitario('full')">
              <span class="m3-btn-text-col">
                <strong>Bancar 100% da Ajuda</strong>
                <small>+${p.recompensa.comunidade} Comun. • +${p.recompensa.credibilidade} Cred. • ${p.recompensa.calor}% Calor</small>
              </span>
              <span class="m3-btn-price">${fmt(p.custo)}</span>
            </button>
            <button class="m3-btn-tonal" ${podeParcial ? "" : "disabled"} onclick="VE.responderPedidoComunitario('half')">
              <span class="m3-btn-text-col">
                <strong>Contribuir com Metade</strong>
                <small>+${Math.round(p.recompensa.comunidade * 0.55)} Comun. • +${Math.round(p.recompensa.credibilidade * 0.5)} Cred.</small>
              </span>
              <span class="m3-btn-price">${fmt(custoParcial)}</span>
            </button>
            <button class="m3-btn-outlined m3-btn-danger" onclick="VE.responderPedidoComunitario('recusar')">
              <span class="m3-btn-text-col">
                <strong>Recusar Pedido Agora</strong>
                <small>-8 Apoio Comunitário • -4 Credibilidade</small>
              </span>
              <span class="m3-btn-price">R$ 0</span>
            </button>
            <div class="m3-body-xs m3-muted">Debita prioritariamente do Saldo Limpo (PJ) ou Caixa Vivo.</div>
          </div>
        ` : `
          <div class="m3-status-banner">
            <span class="material-symbols-rounded">verified</span>
            <span>Registro histórico visualizado no mapa (${p.status || "Atendido"}).</span>
          </div>
          <button class="m3-btn-tonal" onclick="VE.limparPinComunitarioMapa()">Voltar ao Inspetor de Territórios</button>
        `}
      </div>
    `;
    const commBox = insp.querySelector(".m3-comm-inspector");
    if (commBox) {
      gsap.fromTo(commBox, { opacity: 0, y: 16, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.38, ease: "power2.out" });
    }
    return;
  }

  const sel = s.territorios.find(t => t.id === s.selectedNodeId) || s.territorios[0];
  if (!sel) return;

  const cambistasPonto = s.staff.filter(st => st.cargo === "Cambista" && st.pontoId === sel.id);
  const podeDinheiro = s.caixaVivo >= sel.custo || s.saldoLimpo >= sel.custo;
  const reqCom = sel.comunidadeMin || 0;
  const podeComunidade = s.comunidade >= reqCom;
  const podeComprar = podeDinheiro && podeComunidade;
  const custoPos = 2200 * sel.tier;
  const comercios = sel.comercios || [];
  const bonusVolComercios = comercios.reduce((acc, c) => acc + (c.convencido ? c.bonusVol : 0), 0);

  const pendingBanner = s.pedidoComunitarioAtual ? `
    <div class="m3-alert-card" onclick="VE.abrirPedidoComunitarioNoMapa(false)">
      <img src="${s.pedidoComunitarioAtual.avatar}" alt="Comunidade" class="m3-avatar-sm" />
      <div style="flex:1; min-width:0;">
        <div class="m3-label-xs" style="color:${s.pedidoComunitarioAtual.cor}">PEDIDO SOCIAL ATIVO</div>
        <div class="m3-body-xs" style="font-weight:600;">${s.pedidoComunitarioAtual.local}</div>
      </div>
      <span class="material-symbols-rounded">my_location</span>
    </div>
  ` : "";

  if (!sel.owned) {
    const entradaCom = comercios[0];
    const previewComerciosHtml = comercios.map((c, idx) => `
      <div class="m3-mini-stat" style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
        <div style="display:flex; align-items:center; gap:7px; min-width:0;">
          <span class="material-symbols-rounded" style="font-size:18px;">${c.icone}</span>
          <div style="min-width:0;">
            <strong style="font-size:0.74rem; display:block;">${c.nome}</strong>
            <span style="font-size:0.65rem;">Dono: ${c.dono} • Comun. ≥ ${c.comunidadeMin}${idx > 0 ? ` • +${fmt(c.bonusVol)}/dia` : " • Ponto Inicial"}</span>
          </div>
        </div>
      </div>
    `).join("");

    insp.innerHTML = `
      ${pendingBanner}
      <div class="m3-insp-header">
        <span class="m3-chip-tonal">Tier ${sel.tier} • ${sel.cidade}</span>
        <h3 class="m3-title-md">${sel.nome}</h3>
        <div class="m3-body-xs m3-muted">Bairro ${sel.bairro} • GPS ${sel.lat.toFixed(4)}, ${sel.lng.toFixed(4)}</div>
      </div>
      ${sel.rival ? `
        <div class="m3-warning-box">
          <img src="${getUniqueAvatar(sel.rival)}" alt="${sel.rival}" class="m3-avatar-sm" />
          <span>Território disputado com <strong>${sel.rival}</strong></span>
        </div>
      ` : ""}
      <div class="m3-kpi-pair">
        <div class="m3-mini-stat"><span>Movimento / Dia</span><strong class="tone-green">${fmt(sel.baseVol)}</strong></div>
        <div class="m3-mini-stat">
          <span>Comunidade Exigida</span>
          <strong class="${podeComunidade ? "tone-green" : "tone-red"}">${Math.round(s.comunidade)} / ${reqCom}</strong>
        </div>
      </div>
      <div class="m3-section-sub">🏪 Comércios Locais para Convencer (${comercios.length})</div>
      <div class="m3-stack-sm">${previewComerciosHtml}</div>
      ${!podeComunidade ? `
        <div class="m3-warning-box" style="font-size:0.73rem;">
          <span class="material-symbols-rounded">groups</span>
          <span>Você precisa de <strong>${reqCom} pontos de Comunidade</strong> para convencer <strong>${entradaCom?.dono || "os comerciantes"}</strong> (${entradaCom?.nome || sel.cidade}) a abrir o ponto!</span>
        </div>
      ` : ""}
      <button class="m3-btn-filled" ${podeComprar ? "" : "disabled"} onclick="VE.comprarTerritorio('${sel.id}')">
        <span>${!podeComunidade ? `Falta Comunidade (${Math.round(s.comunidade)}/${reqCom})` : sel.rival ? "Convencer Comércio & Disputar" : `Convencer ${entradaCom?.nome || "Comércio"}`}</span>
        <strong>${fmt(sel.custo)}</strong>
      </button>
      <div class="m3-body-xs m3-muted">Exige apoio da comunidade + acerto via Caixa Vivo ou Saldo Limpo (PJ).</div>
    `;
    return;
  }

  const staffHtml = cambistasPonto.length > 0
    ? cambistasPonto.map(c => {
        const fin = c.financas;
        const res = fin?.lucroOperacional || 0;
        return `
          <div class="m3-staff-mini">
            <img src="${c.avatar}" alt="${c.nome}" class="m3-avatar-md" />
            <div style="flex:1; min-width:0;">
              <strong>${c.nome}</strong>
              <div class="m3-body-xs m3-muted">Arrec.: ${fmt(fin?.arrecadadoBruto || 0)} • Prêmios: ${fmt(fin?.premiosAnotados || 0)}</div>
              <div class="m3-body-xs ${res >= 0 ? "tone-green" : "tone-red"}" style="font-weight:700;">
                ${res >= 0 ? "Lucro" : "Prejuízo"}: ${res >= 0 ? "+" : ""}${fmt(res)}
              </div>
            </div>
          </div>
        `;
      }).join("")
    : `<div class="m3-body-xs m3-muted">Nenhum apontador alocado neste ponto.</div>`;

  const calorLoc = Math.round(typeof sel.calorLocal === "number" ? sel.calorLocal : sel.calor);
  const autEixo = (s.autoridades || []).find(a => a.eixo === sel.eixoPolicial);
  const statusExtra = (sel.interditadoTurnos || 0) > 0
    ? `<div class="m3-warning-box">⛔ <strong>PONTO INTERDITADO</strong> pela polícia por mais ${sel.interditadoTurnos} turno(s).</div>`
    : (sel.esfriandoTurnos || 0) > 0
      ? `<div class="m3-status-banner">❄️ Esfriando ponto por mais ${sel.esfriandoTurnos} turno(s) (Calor caindo).</div>`
      : "";

  const rivalBox = s.nivelCampanha >= 3 && sel.rival && !sel.rivalExpulso ? `
    <div class="m3-mini-stat">
      <span>⚔️ Disputa com ${sel.rival} (${(sel.guerraCotacaoTurnos || 0) > 0 ? "GUERRA 20x ATIVA!" : "Domínio Territorial"})</span>
      <strong class="${(sel.dominioPct || 0) >= 75 ? "tone-green" : "tone-amber"}">Seu Domínio: ${sel.dominioPct}%</strong>
      <div class="m3-prog-track"><div class="m3-prog-fill" style="width:${sel.dominioPct}%;"></div></div>
      <div style="display:flex; gap:6px; margin-top:6px; flex-wrap:wrap;">
        ${(sel.guerraCotacaoTurnos || 0) > 0 && !sel.cobrindoCotacao ? `<button class="m3-btn-tonal-sm" onclick="VE.contraAtacarRivalUI('${sel.id}','cobrir')">Cobrir 20x</button>` : ""}
        <button class="m3-btn-tonal-sm" onclick="VE.contraAtacarRivalUI('${sel.id}','campanha')">Campanha (R$ 1,8k)</button>
        ${(sel.dominioPct || 0) >= 80 ? `<button class="m3-btn-filled m3-btn-sm" onclick="VE.contraAtacarRivalUI('${sel.id}','expulsar')">Expulsar Rival</button>` : ""}
      </div>
    </div>
  ` : "";

  const comerciosOwnedHtml = comercios.map(c => {
    const okCom = s.comunidade >= c.comunidadeMin;
    const okGrana = s.caixaVivo >= c.custoAcerto || s.saldoLimpo >= c.custoAcerto;
    return `
      <div class="m3-mini-stat" style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
        <div style="display:flex; align-items:center; gap:7px; min-width:0; flex:1;">
          <span class="material-symbols-rounded" style="font-size:18px;">${c.icone}</span>
          <div style="min-width:0;">
            <strong style="font-size:0.74rem; display:block;">${c.nome}</strong>
            <span style="font-size:0.65rem;">Dono: ${c.dono}${c.bonusVol > 0 ? ` • +${fmt(c.bonusVol)}/dia` : " • Sede"} • Comun. ≥ ${c.comunidadeMin}</span>
          </div>
        </div>
        ${c.convencido
          ? `<span class="m3-chip-tonal tone-bg-green" style="font-size:0.65rem;">Ativo ✓</span>`
          : `<button class="m3-btn-tonal-sm" style="padding:4px 8px; font-size:0.68rem;" ${okCom && okGrana ? "" : "disabled"} onclick="VE.convencerComercioUI('${sel.id}','${c.id}')">${okCom ? `Convencer (${fmt(c.custoAcerto)})` : `Comun. ${Math.round(s.comunidade)}/${c.comunidadeMin}`}</button>`
        }
      </div>
    `;
  }).join("");

  insp.innerHTML = `
    ${pendingBanner}
    <div class="m3-insp-header">
      <span class="m3-chip-tonal tone-bg-green">Ponto Ativo • Tier ${sel.tier}</span>
      <h3 class="m3-title-md">${sel.nome}</h3>
      <div class="m3-body-xs m3-muted">${sel.cidade} • Bairro ${sel.bairro} • Mov.: ${fmt(sel.baseVol + bonusVolComercios)}/dia</div>
    </div>
    ${statusExtra}
    <div class="m3-kpi-pair">
      <div class="m3-mini-stat">
        <span>Calor Local</span>
        <strong class="${calorLoc >= 55 ? "tone-red" : calorLoc >= 30 ? "tone-amber" : "tone-green"}">${calorLoc}%</strong>
      </div>
      <div class="m3-mini-stat">
        <span>Inquérito no Eixo</span>
        <strong class="${autEixo && autEixo.investigacao >= 65 ? "tone-red" : ""}">${s.nivelCampanha >= 2 && autEixo ? Math.round(autEixo.investigacao) + "%" : "Nível 2"}</strong>
      </div>
    </div>
    ${rivalBox}
    <div class="m3-section-sub">🏪 Comércios Parceiros no Bairro (${comercios.filter(c => c.convencido).length}/${comercios.length})</div>
    <div class="m3-stack-sm">${comerciosOwnedHtml}</div>
    <div class="m3-section-sub">Apontadores no Ponto (${cambistasPonto.length})</div>
    <div class="m3-stack-sm">${staffHtml}</div>
    <div class="m3-mini-stat">
      <span>Infraestrutura do Ponto</span>
      <strong>${sel.pos ? "POS 4G (+28% Volume / Comissão 15%)" : "Bloco Papel Carbono (Comissão 18%)"}</strong>
    </div>
    <div class="m3-action-stack">
      <button class="m3-btn-filled" ${sel.pos || s.caixaVivo < custoPos ? "disabled" : ""} onclick="VE.upgradePos('${sel.id}', ${custoPos})">
        <span>Upgrade para Maquininha POS 4G</span>
        <strong>${sel.pos ? "Instalado" : fmt(custoPos)}</strong>
      </button>
      ${s.nivelCampanha >= 2 ? `
        <button class="m3-btn-tonal" ${(sel.esfriandoTurnos || 0) > 0 || (sel.interditadoTurnos || 0) > 0 ? "disabled" : ""} onclick="VE.esfriarPontoUI('${sel.id}')">
          <span>❄️ Esfriar Ponto (Fecha 6 turnos, -Calor)</span>
          <strong>Grátis</strong>
        </button>
      ` : ""}
      <button class="m3-btn-tonal" ${s.caixaVivo < 500 ? "disabled" : ""} onclick="VE.acaoPolitica('arrego')">
        <span>Pagar Arrego Local (-25% Calor)</span>
        <strong>R$ 500</strong>
      </button>
    </div>
  `;
}

export function renderMapa(): void {
  if (initLeafletMap()) {
    renderLeafletLayers();
  }
  renderInspectorMapa();
}
