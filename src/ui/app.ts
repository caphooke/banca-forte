import { audioManager } from "../audio/audioManager";
import { createEmptyStaffFinancas, engine, fmt, TURNOS } from "../core/engine";
import {
  buildAcaoPoliticaCutscene,
  buildContratacaoCutscene,
  buildCupulaAcaoCutscene,
  buildExpansaoTerritorioCutscene,
  buildFachadaCompradaCutscene,
  buildIntromissaoTerritorioCutscene,
  buildInvestigacao80Cutscene,
  buildUpgradePosCutscene
} from "../data/actionCutscenes";
import { ANIMAIS } from "../data/animais";
import { PEDIDOS_COMUNIDADE } from "../data/comunidade";
import { MEMBROS_CUPULA } from "../data/equipe_fachadas";
import type { ExtracaoHistoricoItem, GanhadorBilhete, ResumoApontadorTurno, RpgSkillKey } from "../types/game";
import {
  ensureUserDocument,
  getCurrentUser,
  isFirebaseReady,
  isMasterAdminUser,
  loadCloudSave,
  logoutUser,
  scheduleCloudSync,
  subscribeAuth,
  translateFirebaseError
} from "../firebase/authService";
import { closeAuthOverlay, openAuthOverlay, showAccountBlockedOverlay } from "./authModal";
import { animateDrawReveal, cutscenePlayer } from "./cutscenes";
import { getUniqueAvatar } from "./avatarStudio";
import { rpgDice } from "./diceRoller";
import { isIntroVideoOpen, playIntroVideo } from "./introVideo";
import { refreshMasterAdminData, renderMasterAdminView } from "./masterAdmin";
import {
  atualizarTemaMapa,
  focarPedidoNoMapa,
  focusMapAxis,
  limparPinComunitarioMapa,
  renderMapa,
  selecionarTerritorio,
  setMapLayer,
  toggleMapOverlay,
  zoomMap
} from "./map";
import { openProfileSetupModal, renderPerfilView } from "./perfilRpg";
import { createSistemasUi } from "./sistemas_ui";

let ledgerFilter: "todos" | "extracao" | "operacional" = "todos";
let snackbarTimer: number | null = null;
let pendingCommunityAutoMap = false;
let pendingCutsceneQueue: string[] = [];
let saasMenuCloseTimer: number | null = null;
let saasMenuOpenedByHoverAt = 0;

const TAB_LABELS: Record<string, string> = {
  mesa: "Cartela & Descarga",
  mapa: "Mapa & Comércios",
  equipe: "Equipe & Apontadores",
  estatisticas: "Estatísticas",
  poder: "Poder & Polícia",
  cupula: "Conselho / Cúpula",
  gestao: "Fachadas & Social",
  perfil: "Perfil & Skills",
  admin: "Painel Mestre"
};

export function openSaasMenu(): void {
  if (saasMenuCloseTimer !== null) {
    window.clearTimeout(saasMenuCloseTimer);
    saasMenuCloseTimer = null;
  }
  const anchor = document.getElementById("saas-menu-anchor");
  const trigger = document.getElementById("btn-saas-menu");
  if (anchor) anchor.classList.add("open");
  if (trigger) trigger.setAttribute("aria-expanded", "true");
}

export function closeSaasMenu(): void {
  if (saasMenuCloseTimer !== null) {
    window.clearTimeout(saasMenuCloseTimer);
    saasMenuCloseTimer = null;
  }
  const anchor = document.getElementById("saas-menu-anchor");
  const trigger = document.getElementById("btn-saas-menu");
  if (anchor) anchor.classList.remove("open");
  if (trigger) trigger.setAttribute("aria-expanded", "false");
}

export function toggleSaasMenu(): void {
  const anchor = document.getElementById("saas-menu-anchor");
  if (!anchor) return;
  const isOpen = anchor.classList.contains("open");
  if (isOpen && Date.now() - saasMenuOpenedByHoverAt < 380) {
    return;
  }
  if (isOpen) closeSaasMenu();
  else openSaasMenu();
}

function queueCutscene(id: string): void {
  if (!pendingCutsceneQueue.includes(id)) pendingCutsceneQueue.push(id);
}

function playQueuedCutsceneById(id: string, onComplete: () => void): boolean {
  if (id.startsWith("inv80_")) {
    const autId = id.slice(6);
    const aut = (engine.state.autoridades || []).find(a => a.id === autId);
    if (!aut) return false;
    cutscenePlayer.playScript(buildInvestigacao80Cutscene(aut), onComplete);
    return true;
  }
  return cutscenePlayer.playById(id, engine.state, { onComplete });
}

function flushNextCutscene(): void {
  while (pendingCutsceneQueue.length > 0) {
    const id = pendingCutsceneQueue.shift()!;
    const played = playQueuedCutsceneById(id, () => {
      engine.saveGame();
      flushNextCutscene();
    });
    if (played) {
      engine.saveGame();
      return;
    }
  }
}

export function toast(msg: string): void {
  const el = document.getElementById("m3-snackbar");
  if (!el) return;
  el.innerText = msg;
  el.classList.add("show");
  if (snackbarTimer !== null) window.clearTimeout(snackbarTimer);
  snackbarTimer = window.setTimeout(() => el.classList.remove("show"), 3200);
}

export function addFeed(tipo: string, tag: string, texto: string, onClickFn?: () => void): void {
  const list = document.getElementById("feed-list");
  if (!list) return;
  const el = document.createElement("div");
  el.className = `feed-item ${tipo}`;
  el.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:center; gap:6px;"><span class="feed-tag">${tag}</span><button type="button" class="feed-speak-btn" title="Ouvir narração gaúcha" style="border:none; background:transparent; cursor:pointer; font-size:0.78rem; padding:0 2px; opacity:0.72;">🗣️</button></div><div>${texto}</div>`;
  const speakBtn = el.querySelector(".feed-speak-btn") as HTMLButtonElement | null;
  if (speakBtn) {
    speakBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      audioManager.narrate(`${tag}. ${texto}`, { gender: tipo === "dream" ? "f" : "m" });
    });
  }
  if (typeof onClickFn === "function") {
    el.onclick = onClickFn;
    el.title = "Clique para abrir no mapa";
  }
  list.prepend(el);
  while (list.children.length > 50) list.removeChild(list.lastChild!);
  const countEl = document.getElementById("feed-count");
  if (countEl) countEl.innerText = `${list.children.length}`;
  const miniCount = document.getElementById("feed-count-mini");
  if (miniCount) miniCount.innerText = `${list.children.length}`;
}

export function switchTab(tabId: string, btn?: HTMLElement | null): void {
  if (tabId === "admin" && !isMasterAdminUser()) {
    toast("Acesso restrito ao Administrador Mestre.");
    tabId = "mesa";
    btn = null;
  }
  document.querySelectorAll(".nav-pill-btn").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  const targetBtn = btn || document.querySelector<HTMLElement>(`.nav-pill-btn[data-tab="${tabId}"]`);
  if (targetBtn) targetBtn.classList.add("active");
  document.getElementById(`view-${tabId}`)?.classList.add("active");
  const activeLbl = document.getElementById("saas-active-tab-label");
  if (activeLbl) activeLbl.innerText = TAB_LABELS[tabId] || "Menu";
  closeSaasMenu();
  if (tabId === "mapa") setTimeout(() => renderMapa(), 40);
  if (tabId === "estatisticas") renderEstatisticas();
  if (tabId === "poder") sistemasUi.renderPoderView();
  if (tabId === "perfil") renderPerfilView(renderTudo, toast);
  if (tabId === "admin") void refreshMasterAdminData(toast);
}

export function applyTheme(theme: "light" | "dark"): void {
  document.documentElement.setAttribute("data-theme", theme);
  const icon = document.getElementById("theme-icon");
  if (icon) icon.innerText = theme === "dark" ? "light_mode" : "dark_mode";
  try { localStorage.setItem("ve_m3_theme", theme); } catch {}
  atualizarTemaMapa();
}

export function toggleTheme(): void {
  const cur = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(cur === "dark" ? "light" : "dark");
}

export function applySidebarState(collapsed: boolean): void {
  const shell = document.querySelector(".m3-shell");
  if (shell) shell.classList.toggle("sidebar-collapsed", collapsed);
  const ic = document.getElementById("sidebar-toggle-icon");
  if (ic) ic.innerText = collapsed ? "dock_to_left" : "chevron_right";
  try { localStorage.setItem("ve_sidebar_collapsed", collapsed ? "1" : "0"); } catch {}
  setTimeout(() => {
    if (document.getElementById("view-mapa")?.classList.contains("active")) renderMapa();
  }, 100);
}

export function toggleSidebar(): void {
  const shell = document.querySelector(".m3-shell");
  if (!shell) return;
  applySidebarState(!shell.classList.contains("sidebar-collapsed"));
}

const sistemasUi = createSistemasUi({ toast, addFeed, renderTudo, switchTab });

export function atualizarLMax(val: string | number): void {
  engine.state.lMax = Number(val);
  const el = document.getElementById("lmax-display");
  if (el) el.innerText = fmt(engine.state.lMax);
  renderTudo();
  engine.saveGame();
}

export function alternarOverride(grupo: number): void {
  audioManager.play("click");
  const atual = engine.state.overrides[grupo] || "auto";
  engine.state.overrides[grupo] = atual === "auto" ? "hold" : atual === "hold" ? "dump" : "auto";
  renderTudo();
}

export async function comprarTerritorio(id: string): Promise<void> {
  const s = engine.state;
  const t = s.territorios.find(x => x.id === id);
  if (!t || t.owned) return;
  const reqCom = t.comunidadeMin || 0;
  if (s.comunidade < reqCom) {
    const entrada = t.comercios?.[0];
    audioManager.play("alert");
    toast(`Falta Comunidade! Precisa de ${reqCom}/100 (atual: ${Math.round(s.comunidade)}) para convencer ${entrada?.dono || "os comerciantes"} em ${t.cidade}.`);
    return;
  }
  if (s.caixaVivo < t.custo && s.saldoLimpo < t.custo) {
    toast("Saldo insuficiente para abrir este ponto.");
    return;
  }

  // Rolagem de dados RPG (2d6 + Skill) para validar invasão de território rival ou abertura em comércio local!
  const isRival = Boolean(t.rival);
  const entrada = t.comercios?.[0];
  const cd = Math.min(12, (isRival ? 7 : 6) + t.tier);
  const roll = await rpgDice.roll(s, {
    titulo: isRival ? `Avançar em ${t.cidade} (${t.rival})` : `Convencer ${entrada?.nome || t.cidade}`,
    subtitulo: isRival
      ? `Teste de Império & Intimidação para invadir o território de ${t.rival} em ${t.cidade}.`
      : `Teste de Carisma Comunitário para convencer ${entrada?.dono || "o comerciante"} a abrir ponto da ${s.perfil.nomeBanca}.`,
    skill: isRival ? "intimidacao" : "carisma",
    cd,
    targetName: isRival ? (t.rival as string) : (entrada?.dono || t.cidade),
    targetAvatar: isRival ? getUniqueAvatar(t.rival as string) : getUniqueAvatar("Seu Antônio (Sócio)")
  });

  if (!roll.ok) {
    const taxaScout = Math.min(500, Math.round(t.custo * 0.08));
    if (s.caixaVivo >= taxaScout && taxaScout > 0) {
      s.caixaVivo = Number((s.caixaVivo - taxaScout).toFixed(2));
      engine.registrarMovimentoCaixa("expansao", `Tentativa frustrada em ${t.cidade} (dados ${roll.total} vs CD ${cd})`, -taxaScout, 0);
    }
    if (isRival) {
      s.calor = Math.min(100, Number((s.calor + (roll.falhaCritica ? 8 : 4)).toFixed(1)));
      addFeed("police", "Invasão Barrada!", `${t.rival} barrou teu avanço em ${t.cidade} nos dados (${roll.total} vs CD ${cd}).`);
    } else {
      addFeed("log", "Negociação Adiada", `${entrada?.dono || "Comerciante"} em ${t.cidade} pediu pra conversar outro dia (${roll.total} vs CD ${cd}).`);
    }
    toast(`🎲 Não passou nos dados (${roll.total} vs CD ${cd})! Melhore suas Skills em Perfil & Skills.`);
    engine.saveGame();
    renderTudo();
    return;
  }

  let deltaVivo = 0;
  let deltaLimpo = 0;
  if (s.caixaVivo >= t.custo) {
    s.caixaVivo = Number((s.caixaVivo - t.custo).toFixed(2));
    deltaVivo = -t.custo;
  } else {
    s.saldoLimpo = Number((s.saldoLimpo - t.custo).toFixed(2));
    deltaLimpo = -t.custo;
  }

  t.owned = true;
  t.dominioPct = t.rival ? (roll.critico ? 75 : 55) : 100;
  if (t.comercios && t.comercios.length > 0) {
    t.comercios[0].convencido = true;
  }
  s.calor = Math.min(100, Number((s.calor + Math.round(t.calor * 0.55)).toFixed(1)));
  s.statsBanca.gastosExpansao = Number((s.statsBanca.gastosExpansao + t.custo).toFixed(2));
  engine.registrarMovimentoCaixa("expansao", `Abertura de ponto: ${t.nome} (${t.cidade})`, deltaVivo, deltaLimpo);
  addFeed("log", "Expansão RMPA", `Novo ponto inaugurado em ${t.nome} (${t.cidade})!`);

  audioManager.play("cash");
  const res = engine.gerarDemandaTurno(true);
  if (res.levelUp.subiu && res.levelUp.info) {
    audioManager.play("levelUp");
    addFeed("cupula", `⬆️ ${res.levelUp.info.titulo}`, `Novos sistemas desbloqueados: ${res.levelUp.info.desbloqueia.join(" • ")}!`, () => switchTab("poder"));
    queueCutscene(res.levelUp.novoNivel === 2 ? "nivel_2_policia" : res.levelUp.novoNivel === 3 ? "nivel_3_rivais" : "nivel_4_cupula");
  }
  if (res.entrouCupula) {
    addFeed("cupula", "Convite da Cúpula", "Você conquistou assento oficial na Mesa da Cúpula da RMPA!");
    queueCutscene("cupula_convite");
  }
  toast(`Ponto aberto em ${t.cidade}!`);
  engine.saveGame();
  renderTudo();
  cutscenePlayer.playScript(buildExpansaoTerritorioCutscene(t), () => flushNextCutscene());
}

export function upgradePos(id: string, custo: number): void {
  const s = engine.state;
  const t = s.territorios.find(x => x.id === id);
  if (!t || t.pos || s.caixaVivo < custo) {
    toast("Caixa vivo insuficiente para instalar POS 4G.");
    return;
  }
  s.caixaVivo = Number((s.caixaVivo - custo).toFixed(2));
  t.pos = true;
  s.calor = Math.min(100, Number((s.calor + 4).toFixed(1)));
  s.statsBanca.gastosExpansao = Number((s.statsBanca.gastosExpansao + custo).toFixed(2));
  engine.registrarMovimentoCaixa("expansao", `Upgrade POS 4G em ${t.nome} (${t.cidade})`, -custo, 0);
  addFeed("log", "Tecnologia POS 4G", `Maquininhas POS 4G instaladas em ${t.nome}! Volume +28% e comissão 15%.`);
  audioManager.play("cash");
  engine.gerarDemandaTurno(true);
  toast(`POS 4G instalado em ${t.cidade}!`);
  engine.saveGame();
  renderTudo();
  cutscenePlayer.playScript(buildUpgradePosCutscene(t, custo));
}

export function contratarCandidato(candId: string): void {
  const s = engine.state;
  const idx = s.candidatos.findIndex(c => c.id === candId);
  if (idx === -1) return;
  const cand = s.candidatos[idx];
  if (s.caixaVivo < cand.custoContratacao) {
    toast("Caixa vivo insuficiente para contratar!");
    return;
  }

  let pontoAlvo: string | null = null;
  if (cand.cargo === "Cambista") {
    const selEl = document.getElementById(`hire-ponto-${candId}`) as HTMLSelectElement | null;
    if (selEl && selEl.value) {
      pontoAlvo = selEl.value;
    } else {
      const pontosOwned = s.territorios.filter(t => t.owned);
      const semCambista = pontosOwned.find(t => !s.staff.some(st => st.cargo === "Cambista" && st.pontoId === t.id));
      pontoAlvo = (semCambista || pontosOwned[0]).id;
    }
  }

  s.caixaVivo = Number((s.caixaVivo - cand.custoContratacao).toFixed(2));
  s.statsBanca.gastosEquipe = Number((s.statsBanca.gastosEquipe + cand.custoContratacao).toFixed(2));
  engine.registrarMovimentoCaixa("equipe", `Contratação de ${cand.nome} (${cand.cargo})`, -cand.custoContratacao, 0);

  s.staff.push({ ...cand, pontoId: pontoAlvo, financas: createEmptyStaffFinancas(cand.custoContratacao) });
  s.candidatos.splice(idx, 1);

  if (cand.traco.nome === "Conhece Todo Mundo") s.comunidade = Math.min(100, s.comunidade + 6);
  audioManager.play("stamp");
  addFeed("log", "Contratação", `${cand.nome} (${cand.cargo}) entrou para a equipe!`);
  toast(`${cand.nome} contratado(a)!`);
  engine.gerarDemandaTurno(true);
  engine.saveGame();
  renderTudo();
  const pontoObj = s.territorios.find(x => x.id === pontoAlvo);
  cutscenePlayer.playScript(buildContratacaoCutscene(cand, pontoObj ? `${pontoObj.nome} (${pontoObj.cidade})` : "Sapucaia do Sul"));
}

export function alocarApontador(staffId: string, novoPontoId: string): void {
  const st = engine.state.staff.find(x => x.id === staffId);
  const ponto = engine.state.territorios.find(t => t.id === novoPontoId && t.owned);
  if (!st || !ponto) return;
  st.pontoId = ponto.id;
  audioManager.play("click");
  toast(`${st.nome} alocado(a) em ${ponto.cidade}.`);
  engine.saveGame();
  renderTudo();
}

export function demitirStaff(staffId: string): void {
  if (staffId === "st_init") return;
  const idx = engine.state.staff.findIndex(st => st.id === staffId);
  if (idx === -1) return;
  const rem = engine.state.staff[idx];
  engine.state.staff.splice(idx, 1);
  addFeed("log", "Desligamento", `${rem.nome} foi desligado da equipe.`);
  toast(`${rem.nome} desligado(a).`);
  engine.gerarDemandaTurno(true);
  engine.saveGame();
  renderTudo();
}

export function buscarCandidatosUI(): void {
  if (!engine.atualizarCandidatos(true)) {
    toast("Caixa vivo insuficiente (R$ 150)!");
    return;
  }
  audioManager.play("click");
  toast("Novas indicações de apontadores disponíveis.");
  engine.saveGame();
  renderTudo();
}

export function togglePoliticaRH(tipo: "caixinha" | "gerente"): void {
  engine.state.politicasRH[tipo] = !engine.state.politicasRH[tipo];
  const ativo = engine.state.politicasRH[tipo];
  audioManager.play("click");
  toast(tipo === "caixinha"
    ? `Caixinha de Assistência ${ativo ? "ATIVADA (+12 Lealdade fixa)" : "DESATIVADA"}.`
    : `Gerente de Área ${ativo ? "ATIVADO (bloqueia Mão Leve)" : "DESATIVADO"}.`);
  engine.saveGame();
  renderTudo();
}

export function toggleCupulaIntake(): void {
  const s = engine.state;
  if (!s.membroCupula) return;
  s.cupulaIntakeAtivo = !s.cupulaIntakeAtivo;
  audioManager.play("click");
  addFeed("cupula", "Mesa de Resseguro", s.cupulaIntakeAtivo
    ? "Recebimento de descarga externa ATIVADO! Bancas menores da RMPA agora repassam apostas para você."
    : "Recebimento de descarga externa PAUSADO.");
  engine.gerarDemandaTurno(true);
  engine.saveGame();
  renderTudo();
}

export function contribuirFundoMutuo(): void {
  const s = engine.state;
  if (!s.membroCupula || s.caixaVivo < 5000) return;
  s.caixaVivo = Number((s.caixaVivo - 5000).toFixed(2));
  s.prestigioCupula = Math.min(100, s.prestigioCupula + 15);
  s.calor = Math.max(0, Number((s.calor - 12).toFixed(1)));
  s.statsBanca.gastosPolitica = Number((s.statsBanca.gastosPolitica + 5000).toFixed(2));
  engine.registrarMovimentoCaixa("cupula", "Aporte no Fundo de Compensação da Cúpula", -5000, 0);
  addFeed("cupula", "Fundo de Compensação", "Aporte de R$ 5.000 realizado na Cúpula (+15 Prestígio, -12% Calor).");
  audioManager.play("cash");
  toast("Aporte realizado na Cúpula!");
  engine.saveGame();
  renderTudo();
  cutscenePlayer.playScript(buildCupulaAcaoCutscene("fundo"));
}

export function neutralizarRivalCupula(): void {
  const s = engine.state;
  if (!s.membroCupula || s.prestigioCupula < 30) return;
  s.prestigioCupula -= 30;
  s.credibilidade = Math.min(100, s.credibilidade + 12);
  addFeed("cupula", "Arbitragem da Mesa", "A Cúpula ordenou que rivais recuem cotações promocionais (+12 Credibilidade).");
  audioManager.play("stamp");
  toast("Arbitragem executada (+12 Credibilidade).");
  engine.saveGame();
  renderTudo();
  cutscenePlayer.playScript(buildCupulaAcaoCutscene("arbitragem"));
}

export function comprarFachada(id: string): void {
  const s = engine.state;
  const f = s.fachadas.find(x => x.id === id);
  if (!f || f.owned || s.caixaVivo < f.custo) return;
  s.caixaVivo = Number((s.caixaVivo - f.custo).toFixed(2));
  f.owned = true;
  s.calor = Math.max(0, Number((s.calor - 10).toFixed(1)));
  s.statsBanca.gastosFachadas = Number((s.statsBanca.gastosFachadas + f.custo).toFixed(2));
  engine.registrarMovimentoCaixa("fachada", `Aquisição de fachada: ${f.nome}`, -f.custo, 0);
  addFeed("log", "Fachada Adquirida", `Agora você controla: ${f.nome}. Calor policial reduzido.`);
  audioManager.play("cash");
  toast(`Fachada ${f.nome} adquirida!`);
  engine.saveGame();
  renderTudo();
  cutscenePlayer.playScript(buildFachadaCompradaCutscene(f));
}

export function lavarDinheiro(id: string): void {
  const s = engine.state;
  const f = s.fachadas.find(x => x.id === id);
  if (!f || !f.owned) return;
  const val = Number(Math.min(f.cap, s.caixaVivo).toFixed(2));
  if (val < 100) return;
  s.caixaVivo = Number((s.caixaVivo - val).toFixed(2));
  const limpo = Number((val * (1 - f.taxa)).toFixed(2));
  s.saldoLimpo = Number((s.saldoLimpo + limpo).toFixed(2));
  s.statsBanca.totalLavadoVivo = Number((s.statsBanca.totalLavadoVivo + val).toFixed(2));
  s.statsBanca.totalLavadoLimpo = Number((s.statsBanca.totalLavadoLimpo + limpo).toFixed(2));
  engine.registrarMovimentoCaixa("fachada", `Esquentamento via ${f.nome} (taxa ${(f.taxa * 100).toFixed(0)}%)`, -val, limpo);
  addFeed("log", "Esquentamento", `${fmt(val)} Vivo convertidos em ${fmt(limpo)} Limpo via ${f.nome}.`);
  audioManager.play("cash");
  toast(`+${fmt(limpo)} creditados no Saldo Limpo (PJ).`);
  engine.saveGame();
  renderTudo();
}

export function acaoPolitica(tipo: "arrego" | "varzea" | "cestas" | "vereador"): void {
  const s = engine.state;
  if (tipo === "arrego" && s.caixaVivo >= 500) {
    s.caixaVivo = Number((s.caixaVivo - 500).toFixed(2));
    s.calor = Math.max(0, Number((s.calor - 25).toFixed(1)));
    s.statsBanca.gastosPolitica = Number((s.statsBanca.gastosPolitica + 500).toFixed(2));
    engine.registrarMovimentoCaixa("politica", "Arrego local (-25% Calor Policial)", -500, 0);
    addFeed("log", "Arrego Pago", "Acerto realizado. Fiscalização recuou (-25% Calor).");
    toast("Arrego pago (-25% Calor Policial).");
  } else if (tipo === "varzea" && s.caixaVivo >= 1200) {
    s.caixaVivo = Number((s.caixaVivo - 1200).toFixed(2));
    s.comunidade = Math.min(100, s.comunidade + 12);
    s.statsBanca.gastosComunidade = Number((s.statsBanca.gastosComunidade + 1200).toFixed(2));
    engine.registrarMovimentoCaixa("social", "Patrocínio de Futebol de Várzea (+12 Comunidade)", -1200, 0);
    addFeed("social", "Apoio Comunitário", "Uniformes entregues ao time de várzea! (+12 Comunidade).");
    toast("Futebol de várzea patrocinado (+12 Comunidade).");
  } else if (tipo === "cestas" && s.saldoLimpo >= 2500) {
    s.saldoLimpo = Number((s.saldoLimpo - 2500).toFixed(2));
    s.comunidade = Math.min(100, s.comunidade + 20);
    s.calor = Math.max(0, Number((s.calor - 10).toFixed(1)));
    s.statsBanca.gastosComunidade = Number((s.statsBanca.gastosComunidade + 2500).toFixed(2));
    engine.registrarMovimentoCaixa("social", "Mutirão de Cestas Básicas (+20 Comunidade, -10% Calor)", 0, -2500);
    addFeed("social", "Ação Social", "Mutirão de cestas básicas no bairro (+20 Comunidade, -10% Calor).");
    toast("Mutirão realizado (+20 Comunidade)!");
  } else if (tipo === "vereador" && s.saldoLimpo >= 8000) {
    s.saldoLimpo = Number((s.saldoLimpo - 8000).toFixed(2));
    s.calor = Math.max(0, Number((s.calor - 40).toFixed(1)));
    s.statsBanca.gastosPolitica = Number((s.statsBanca.gastosPolitica + 8000).toFixed(2));
    engine.registrarMovimentoCaixa("politica", "Articulação Municipal (-40% Calor Policial)", 0, -8000);
    addFeed("log", "Articulação Municipal", "Blindagem institucional garantida (-40% Calor Policial).");
    toast("Articulação municipal concluída (-40% Calor).");
  } else {
    toast("Saldo insuficiente para esta operação!");
    return;
  }
  audioManager.play("cash");
  engine.saveGame();
  renderTudo();
  cutscenePlayer.playScript(buildAcaoPoliticaCutscene(tipo));
}

export function abrirPedidoComunitarioAnimado(forcarNovo: boolean): void {
  const s = engine.state;
  if (!s.pedidoComunitarioAtual) {
    if (!forcarNovo) return;
    engine.sortearPedidoComunitario();
    engine.saveGame();
    renderTudo();
  }
  const p = s.pedidoComunitarioAtual;
  if (!p) return;
  pendingCommunityAutoMap = false;
  fecharModalExtracao(true);
  cutscenePlayer.playCommunityRequest(p, s, {
    onRespond: (escolha) => responderPedidoComunitario(escolha),
    onViewMap: () => {
      focarPedidoNoMapa(p, false, (tab) => switchTab(tab));
      toast(`📍 Localizado no mapa: ${p.local} (Bairro ${p.bairro}, ${p.municipio})`);
    }
  });
}

export function abrirPedidoComunitarioNoMapa(forcarNovo: boolean): void {
  abrirPedidoComunitarioAnimado(forcarNovo);
}

export function verHistoricoComunidadeNoMapa(idx: number): void {
  const h = engine.state.pedidosResolvidos[idx];
  if (!h) return;
  const base = PEDIDOS_COMUNIDADE.find(p => p.id === h.id);
  if (!base) return;
  focarPedidoNoMapa({ ...base, status: h.status }, true, (tab) => switchTab(tab));
}

export function responderPedidoComunitario(escolha: "full" | "half" | "recusar"): void {
  const s = engine.state;
  const p = s.pedidoComunitarioAtual;
  if (!p) return;

  function debitar(valor: number, desc: string): boolean {
    if (s.saldoLimpo >= valor) {
      s.saldoLimpo = Number((s.saldoLimpo - valor).toFixed(2));
      s.statsBanca.gastosComunidade = Number((s.statsBanca.gastosComunidade + valor).toFixed(2));
      engine.registrarMovimentoCaixa("social", desc, 0, -valor);
      return true;
    }
    if (s.caixaVivo >= valor) {
      s.caixaVivo = Number((s.caixaVivo - valor).toFixed(2));
      s.statsBanca.gastosComunidade = Number((s.statsBanca.gastosComunidade + valor).toFixed(2));
      engine.registrarMovimentoCaixa("social", desc, -valor, 0);
      return true;
    }
    return false;
  }

  const foraDoTerritorio = !s.territorios.some(t => t.owned && t.municipioId === p.municipioId);
  const rivalAreaMap: Record<string, string> = {
    saoleo: "Turco do Sinos",
    novohamburgo: "Turco do Sinos",
    sapucaia: "Turco do Sinos",
    canoas: "Alemão da BR",
    esteio: "Alemão da BR",
    gravatai: "Dona Carmem",
    alvorada: "Dona Carmem",
    porto_alegre: "Comendador Silveira"
  };
  const rivalArea = rivalAreaMap[p.municipioId] || "Alemão da BR";
  let perdaConselho = 0;

  if (escolha === "full") {
    if (!debitar(p.custo, `Apoio 100%: ${p.local} (${p.bairro})`)) {
      toast("Saldo insuficiente para bancar 100%.");
      return;
    }
    s.comunidade = Math.min(100, s.comunidade + p.recompensa.comunidade);
    s.credibilidade = Math.min(100, Number((s.credibilidade + p.recompensa.credibilidade).toFixed(1)));
    s.calor = Math.max(0, Number((s.calor + p.recompensa.calor).toFixed(1)));
    s.bairrosProtegidos[p.municipioId] = Math.min(6, (s.bairrosProtegidos[p.municipioId] || 0) + 2);
    s.territorios.filter(t => t.municipioId === p.municipioId).forEach(t => {
      t.calorLocal = Math.max(5, Number(((t.calorLocal || t.calor) + p.recompensa.calor).toFixed(1)));
    });
    if (foraDoTerritorio) {
      perdaConselho = 10;
      s.prestigioCupula = Math.max(0, Number((s.prestigioCupula - perdaConselho).toFixed(1)));
      s.calor = Math.min(100, Number((s.calor + 8).toFixed(1)));
      addFeed("cupula", "⚠️ Conselho de Bancas", `Ajudar fora do seu território (${p.municipio}) chamou atenção de ${rivalArea}! -${perdaConselho} Prestígio no Conselho e +8% Calor.`);
    }
    s.pedidosResolvidos.unshift({ id: p.id, local: p.local, bairro: p.bairro, municipio: p.municipio, titulo: p.titulo, categoria: p.categoria, avatar: p.avatar, status: "Apoiado 100%", dia: s.dia });
    addFeed("social", p.badge, `Você bancou 100% do pedido em ${p.local} (${p.bairro})! (+${p.recompensa.comunidade} Comunidade).`);
    audioManager.play("cash");
    toast(foraDoTerritorio ? `Ajuda entregue em ${p.bairro}, mas ${rivalArea} chiou no Conselho (-${perdaConselho} Prestígio)!` : `Ajuda entregue em ${p.bairro}, ${p.municipio}!`);
  } else if (escolha === "half") {
    const val = Math.round(p.custo * 0.5);
    if (!debitar(val, `Apoio parcial (50%): ${p.local} (${p.bairro})`)) {
      toast("Saldo insuficiente.");
      return;
    }
    const gCom = Math.round(p.recompensa.comunidade * 0.55);
    const gCred = Math.round(p.recompensa.credibilidade * 0.5);
    const gCal = Math.round(p.recompensa.calor * 0.5);
    s.comunidade = Math.min(100, s.comunidade + gCom);
    s.credibilidade = Math.min(100, Number((s.credibilidade + gCred).toFixed(1)));
    s.calor = Math.max(0, Number((s.calor + gCal).toFixed(1)));
    s.bairrosProtegidos[p.municipioId] = Math.min(6, (s.bairrosProtegidos[p.municipioId] || 0) + 1);
    if (foraDoTerritorio) {
      perdaConselho = 5;
      s.prestigioCupula = Math.max(0, Number((s.prestigioCupula - perdaConselho).toFixed(1)));
      s.calor = Math.min(100, Number((s.calor + 4).toFixed(1)));
      addFeed("cupula", "⚠️ Conselho de Bancas", `Apoio parcial fora do seu território (${p.municipio}) incomodou ${rivalArea} (-${perdaConselho} Prestígio no Conselho).`);
    }
    s.pedidosResolvidos.unshift({ id: p.id, local: p.local, bairro: p.bairro, municipio: p.municipio, titulo: p.titulo, categoria: p.categoria, avatar: p.avatar, status: "Apoio Parcial", dia: s.dia });
    addFeed("social", p.badge, `Contribuição parcial entregue em ${p.local} (+${gCom} Comunidade).`);
    audioManager.play("click");
    toast(foraDoTerritorio ? `Apoio entregue, mas ${rivalArea} reclamou no Conselho (-${perdaConselho} Prestígio)!` : `Contribuição parcial entregue em ${p.bairro}.`);
  } else {
    s.comunidade = Math.max(0, s.comunidade - 8);
    s.credibilidade = Math.max(10, Number((s.credibilidade - 4).toFixed(1)));
    s.pedidosResolvidos.unshift({ id: p.id, local: p.local, bairro: p.bairro, municipio: p.municipio, titulo: p.titulo, categoria: p.categoria, avatar: p.avatar, status: "Recusado", dia: s.dia });
    addFeed("police", "Pedido Recusado", `Você negou apoio a ${p.local}. Comunidade insatisfeita (-8 Comunidade).`);
    audioManager.play("loss");
    toast("Pedido recusado (-8 Comunidade).");
  }

  const pedidoRef = p;
  s.pedidoComunitarioAtual = null;
  limparPinComunitarioMapa();
  engine.saveGame();
  renderTudo();
  if (perdaConselho > 0) {
    cutscenePlayer.playScript(buildIntromissaoTerritorioCutscene(pedidoRef, rivalArea, perdaConselho));
  }
}

function buildWinnersTableHtml(ganhadores: GanhadorBilhete[], mostrarTurno: boolean): string {
  if (!ganhadores || ganhadores.length === 0) {
    return `<div class="m3-body-sm m3-muted">Nenhum apostador premiado nesta extração — a banca embolsou o movimento retido!</div>`;
  }
  const totalGanho = ganhadores.reduce((a, g) => a + g.ganhou, 0);
  return `
    <div class="m3-card-head">
      <div>
        <strong class="m3-title-md">🏆 Apostadores Ganhadores (${ganhadores.length} bilhete${ganhadores.length > 1 ? "s" : ""})</strong>
        <div class="m3-body-xs m3-muted">Total pago aos apostadores: <strong class="tone-red">${fmt(totalGanho)}</strong></div>
      </div>
    </div>
    <div class="m3-table-wrap" style="max-height:220px;">
      <table class="m3-table">
        <thead>
          <tr>
            <th>Apostador</th>
            ${mostrarTurno ? "<th>Turno</th>" : ""}
            <th>Prêmio / Bicho</th>
            <th>Modalidade</th>
            <th>Apontador</th>
            <th style="text-align:right;">Apostou</th>
            <th style="text-align:right;">Ganhou</th>
          </tr>
        </thead>
        <tbody>
          ${ganhadores.map(g => `
            <tr>
              <td><strong>${g.apostador}</strong><div class="m3-body-xs m3-muted">${g.pontoNome}</div></td>
              ${mostrarTurno ? `<td><span class="m3-chip-tonal">${g.turnoNome.split(" ")[0]}</span></td>` : ""}
              <td>${g.premioPos}º • ${g.animalEmoji} <strong>${g.animalNome}</strong> <span class="m3-mono-xs">(${g.milhar})</span></td>
              <td>${g.modalidade}</td>
              <td>${g.apontadorNome}</td>
              <td style="text-align:right;">${fmt(g.aposta)}</td>
              <td style="text-align:right;"><strong class="tone-red">${fmt(g.ganhou)}</strong></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function buildApontadoresResumoHtml(lista: ResumoApontadorTurno[]): string {
  if (!lista || lista.length === 0) return "";
  return `
    <div class="m3-winners-section">
      <strong class="m3-title-md">👥 Balanço dos Apontadores</strong>
      <div class="m3-table-wrap" style="max-height:170px;">
        <table class="m3-table">
          <thead>
            <tr>
              <th>Apontador</th>
              <th style="text-align:right;">Arrecadou</th>
              <th style="text-align:right;">Custo (Com.+Sal.)</th>
              <th style="text-align:right;">Prêmios Anotados</th>
              <th style="text-align:right;">Lucro / Prejuízo</th>
            </tr>
          </thead>
          <tbody>
            ${lista.map(a => `
              <tr>
                <td>
                  <div style="display:flex; align-items:center; gap:8px;">
                    <img src="${a.avatar}" class="m3-avatar-sm" alt="${a.nome}" />
                    <div><strong>${a.nome}</strong><div class="m3-body-xs m3-muted">${a.pontoNome}</div></div>
                  </div>
                </td>
                <td style="text-align:right;">${fmt(a.arrecadado)}</td>
                <td style="text-align:right;" class="tone-amber">-${fmt(a.custoTurno)}</td>
                <td style="text-align:right;" class="${a.premiosAnotados > 0 ? "tone-red" : "m3-muted"}">${a.premiosAnotados > 0 ? "-" + fmt(a.premiosAnotados) : "R$ 0,00"}</td>
                <td style="text-align:right;">
                  <span class="m3-chip-tonal ${a.lucroTurno >= 0 ? "tone-bg-green" : "tone-bg-red"}">
                    ${a.lucroTurno >= 0 ? "LUCRO +" : "PREJUÍZO "}${fmt(a.lucroTurno)}
                  </span>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function executarExtracaoUnica(): void {
  const r = engine.simularUmaExtracao(false, "Unitária");
  r.alertas.forEach(a => {
    addFeed(a.tipo, a.titulo, a.msg);
    if (a.cutsceneId) queueCutscene(a.cutsceneId);
  });

  const gen = engine.gerarDemandaTurno(false);
  if (gen.levelUp.subiu && gen.levelUp.info) {
    addFeed("cupula", `⬆️ ${gen.levelUp.info.titulo}`, `Novos sistemas desbloqueados: ${gen.levelUp.info.desbloqueia.join(" • ")}!`, () => switchTab("poder"));
    queueCutscene(gen.levelUp.novoNivel === 2 ? "nivel_2_policia" : gen.levelUp.novoNivel === 3 ? "nivel_3_rivais" : "nivel_4_cupula");
  }
  if (gen.entrouCupula) {
    addFeed("cupula", "Convite da Cúpula", "Você ganhou assento na Mesa da Cúpula da RMPA!");
    queueCutscene("cupula_convite");
  }
  if (gen.novoPedido) {
    const p = gen.novoPedido;
    pendingCommunityAutoMap = true;
    addFeed("social", `📍 Pedido Social • ${p.badge}`, `${p.local} (Bairro ${p.bairro}): ${p.titulo} — Clique para ver no mapa!`, () => abrirPedidoComunitarioNoMapa(false));
  }
  if (engine.state.eventoAtual) {
    addFeed(engine.state.eventoAtual.tipo, `${engine.state.eventoAtual.tag} • Dia ${engine.state.dia}`, engine.state.eventoAtual.texto);
  }

  const modal = document.getElementById("draw-modal")!;
  const box = document.getElementById("draw-modal-content")!;
  const prizesHtml = r.premios.map(p => {
    const dzHtml = p.animal.dezenas.map(dz => `<span class="bicho-dz ${dz === p.dezena ? "hit" : ""}">${dz}</span>`).join("");
    return `
      <div class="draw-prize-slot">
        <div class="prize-slot-label">${p.pos}º Prêmio ${p.pos === 1 ? "★ Cabeça" : ""}</div>
        <div class="bicho-card" style="cursor:default;">
          <span class="bicho-num-badge">${String(p.grupo).padStart(2, "0")}</span>
          <div class="bicho-body">
            <div class="bicho-art"><span class="bicho-emoji">${p.animal.emoji}</span></div>
            <div class="bicho-dezenas-col">${dzHtml}</div>
          </div>
          <div class="bicho-nameplate">${p.animal.nome}</div>
          <div class="bicho-stats">
            <div class="bicho-stat-row"><span>Prêmios:</span><strong class="${p.pagoNestePremio > 0 ? "tone-red" : "tone-green"}">${fmt(p.pagoNestePremio)}</strong></div>
          </div>
        </div>
        <div class="prize-milhar-pill ${p.pos === 1 ? "head" : ""}" data-milhar="${p.milhar}">${p.milhar}</div>
      </div>
    `;
  }).join("");

  const alertasHtml = r.alertas.map(a => `<div class="m3-warning-box">⚠️ <strong>${a.titulo}:</strong> ${a.msg}</div>`).join("");
  const pedidoAtual = engine.state.pedidoComunitarioAtual;

  box.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
      <div>
        <span class="m3-chip-tonal">Extração #${r.numExtracao} • Dia ${r.dia} • ${r.turnoNome}</span>
        <h2 class="m3-title-lg" style="margin-top:4px;">Resultado Oficial da Extração</h2>
      </div>
      <button class="m3-icon-btn" onclick="VE.fecharModalExtracao()">
        <span class="material-symbols-rounded">close</span>
      </button>
    </div>

    <div class="draw-prizes-grid">${prizesHtml}</div>

    <div class="m3-winners-section">${buildWinnersTableHtml(r.ganhadores, false)}</div>
    ${buildApontadoresResumoHtml(r.resumoApontadores)}

    <div class="m3-receipt-card">
      <strong class="m3-title-md">Fechamento de Caixa Contabilizado</strong>
      <div class="m3-receipt-lines">
        <div><span>(+) Apostas Próprias:</span><span>${fmt(r.arrecadacaoBruta)}</span></div>
        <div><span>(-) Descarga Enviada:</span><span>-${fmt(r.descargaEnviada)}</span></div>
        <div><span>(+) Retorno Descarga (18%):</span><span>+${fmt(r.retornoDescarga)}</span></div>
        ${r.receitaCupula > 0 ? `<div><span>(+) Descarga Cúpula (Líq. 85%):</span><span>+${fmt(r.receitaCupula)}</span></div>` : ""}
        <div><span>(-) Comissão Apontadores (${(r.taxaCambista * 100).toFixed(1)}%):</span><span>-${fmt(r.comissaoCambistas)}</span></div>
        <div><span>(-) Folha Equipe &amp; Gerência:</span><span>-${fmt(r.salariosEquipe)}</span></div>
        ${r.caixinhaAssistencia > 0 ? `<div><span>(-) Caixinha de Assistência (1%):</span><span>-${fmt(r.caixinhaAssistencia)}</span></div>` : ""}
        ${r.desvioFraude > 0 ? `<div><span>(-) Desvio Interno:</span><span>-${fmt(r.desvioFraude)}</span></div>` : ""}
        ${r.perdaMalote > 0 ? `<div><span>(-) Perda/Atraso Malote:</span><span>-${fmt(r.perdaMalote)}</span></div>` : ""}
        <div><span>(-) Prêmios Pagos aos Apostadores:</span><span>-${fmt(r.premiosPagos)}</span></div>
        ${r.multaBatida > 0 ? `<div><span>(-) Apreensão Policial:</span><span>-${fmt(r.multaBatida)}</span></div>` : ""}
        ${r.socorroDerrame > 0 ? `<div><span>(+) Empréstimo Emergencial (Derrame):</span><span>+${fmt(r.socorroDerrame)}</span></div>` : ""}
        <div class="m3-receipt-total ${r.lucroLiquido >= 0 ? "tone-green" : "tone-red"}">
          <span>RESULTADO LÍQUIDO DO TURNO:</span>
          <span>${r.lucroLiquido >= 0 ? "+" : ""}${fmt(r.lucroLiquido)}</span>
        </div>
        <div class="m3-body-xs m3-muted" style="margin-top:2px;">
          <span>Caixa Vivo: ${fmt(r.caixaAntes)} ➔ <strong>${fmt(r.caixaDepois)}</strong></span>
          <span>Contabilizado no Livro Caixa ✓</span>
        </div>
      </div>
    </div>

    ${alertasHtml}

    ${pedidoAtual ? `
      <div class="m3-alert-card" onclick="VE.abrirPedidoComunitarioNoMapa(false)">
        <img src="${pedidoAtual.avatar}" alt="Comunidade" class="m3-avatar-md" />
        <div style="flex:1;">
          <div class="m3-label-xs">${pedidoAtual.badge} • PEDIDO DE AJUDA NA RMPA</div>
          <strong>${pedidoAtual.local} — Bairro ${pedidoAtual.bairro}</strong>
          <div class="m3-body-xs">${pedidoAtual.titulo}</div>
        </div>
        <span class="m3-btn-filled m3-btn-sm">Ver Local no Mapa</span>
      </div>
    ` : ""}

    <div style="display:flex; gap:10px; justify-content:flex-end; flex-wrap:wrap;">
      ${pedidoAtual ? `<button class="m3-btn-tonal" style="width:auto;" onclick="VE.abrirPedidoComunitarioNoMapa(false)">📍 Ir ao Local da Comunidade no Mapa</button>` : ""}
      <button class="m3-btn-filled" style="width:auto; padding:10px 24px;" onclick="VE.fecharModalExtracao()">Continuar Operação</button>
    </div>
  `;
  modal.classList.add("open");
  animateDrawReveal(box);
  setTimeout(() => audioManager.play(r.lucroLiquido >= 0 ? "cash" : "loss"), 1350);
  engine.saveGame();
  renderTudo();
}

export function executarExtracaoDiariaUI(): void {
  const res = engine.executarDiaCompleto();
  res.alertas.forEach(a => {
    addFeed(a.tipo, a.titulo, a.msg);
    if (a.cutsceneId) queueCutscene(a.cutsceneId);
  });
  audioManager.play(res.lucroLiquido >= 0 ? "cash" : "loss");
  addFeed("log", `Fechamento Diário (Dia ${res.dia})`, `${res.qtdTurnos} extrações contabilizadas no caixa. ${res.ganhadores.length} apostadores premiados. Resultado: ${res.lucroLiquido >= 0 ? "+" : ""}${fmt(res.lucroLiquido)}.`);

  if (res.levelUp.subiu && res.levelUp.info) {
    addFeed("cupula", `⬆️ ${res.levelUp.info.titulo}`, `Novos sistemas desbloqueados: ${res.levelUp.info.desbloqueia.join(" • ")}!`, () => switchTab("poder"));
    queueCutscene(res.levelUp.novoNivel === 2 ? "nivel_2_policia" : res.levelUp.novoNivel === 3 ? "nivel_3_rivais" : "nivel_4_cupula");
  }
  if (res.entrouCupula) {
    addFeed("cupula", "Convite da Cúpula", "Você ganhou assento na Mesa da Cúpula da RMPA!");
    queueCutscene("cupula_convite");
  }
  if (res.novoPedido) {
    const p = res.novoPedido;
    pendingCommunityAutoMap = true;
    addFeed("social", `📍 Pedido Social • ${p.badge}`, `${p.local} (Bairro ${p.bairro}): ${p.titulo} — Clique para localizar no mapa!`, () => abrirPedidoComunitarioNoMapa(false));
  }

  const modal = document.getElementById("draw-modal")!;
  const box = document.getElementById("draw-modal-content")!;
  const turnosCards = res.extracoes.map(ex => {
    const head = ex.premios[0];
    return `
      <div class="m3-mini-stat">
        <span>${ex.turnoNome} (#${ex.numExtracao})</span>
        <strong>${head.animal.emoji} ${head.animal.nome} (${head.milhar})</strong>
        <small class="${ex.lucroLiquido >= 0 ? "tone-green" : "tone-red"}" style="font-weight:700;">
          ${ex.lucroLiquido >= 0 ? "+" : ""}${fmt(ex.lucroLiquido)} • ${ex.ganhadores.length} ganhador(es)
        </small>
      </div>
    `;
  }).join("");

  const pedidoAtual = engine.state.pedidoComunitarioAtual;
  box.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
      <div>
        <span class="m3-chip-tonal">Extração Diária Completa • Dia ${res.dia} (${res.qtdTurnos} turnos)</span>
        <h2 class="m3-title-lg" style="margin-top:4px;">Balanço Diário &amp; Apostadores Ganhadores</h2>
      </div>
      <button class="m3-icon-btn" onclick="VE.fecharModalExtracao()"><span class="material-symbols-rounded">close</span></button>
    </div>

    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px;">${turnosCards}</div>
    <div class="m3-winners-section">${buildWinnersTableHtml(res.ganhadores, true)}</div>
    ${buildApontadoresResumoHtml(res.resumoApontadores)}

    <div class="m3-receipt-card">
      <strong class="m3-title-md">Demonstrativo Consolidado do Dia ${res.dia}</strong>
      <div class="m3-receipt-lines">
        <div><span>(+) Arrecadação Bruta do Dia:</span><span>${fmt(res.arrecadacaoBruta)}</span></div>
        <div><span>(-) Descarga Enviada:</span><span>-${fmt(res.descargaEnviada)}</span></div>
        <div><span>(+) Retorno de Descarga (18%):</span><span>+${fmt(res.retornoDescarga)}</span></div>
        ${res.receitaCupula > 0 ? `<div><span>(+) Descarga Cúpula (85%):</span><span>+${fmt(res.receitaCupula)}</span></div>` : ""}
        <div><span>(-) Comissões dos Apontadores:</span><span>-${fmt(res.comissaoCambistas)}</span></div>
        <div><span>(-) Folha Equipe &amp; Gerência:</span><span>-${fmt(res.salariosEquipe)}</span></div>
        ${res.caixinhaAssistencia > 0 ? `<div><span>(-) Caixinha de Assistência (1%):</span><span>-${fmt(res.caixinhaAssistencia)}</span></div>` : ""}
        <div><span>(-) Prêmios Pagos aos Apostadores:</span><span>-${fmt(res.premiosPagos)}</span></div>
        ${res.desviosEPerdas > 0 ? `<div><span>(-) Desvios / Malotes:</span><span>-${fmt(res.desviosEPerdas)}</span></div>` : ""}
        ${res.multasPoliciais > 0 ? `<div><span>(-) Apreensões Policiais:</span><span>-${fmt(res.multasPoliciais)}</span></div>` : ""}
        ${res.socorroDerrame > 0 ? `<div><span>(+) Socorro de Derrame:</span><span>+${fmt(res.socorroDerrame)}</span></div>` : ""}
        <div class="m3-receipt-total ${res.lucroLiquido >= 0 ? "tone-green" : "tone-red"}">
          <span>LUCRO LÍQUIDO DO DIA:</span>
          <span>${res.lucroLiquido >= 0 ? "+" : ""}${fmt(res.lucroLiquido)}</span>
        </div>
        <div class="m3-body-xs m3-muted" style="margin-top:2px;">
          <span>Caixa Vivo: ${fmt(res.caixaInicial)} ➔ <strong>${fmt(res.caixaFinal)}</strong></span>
          <span>Todas as ${res.qtdTurnos} extrações contabilizadas no Livro Caixa ✓</span>
        </div>
      </div>
    </div>

    ${pedidoAtual ? `
      <div class="m3-alert-card" onclick="VE.abrirPedidoComunitarioNoMapa(false)">
        <img src="${pedidoAtual.avatar}" alt="Comunidade" class="m3-avatar-md" />
        <div style="flex:1;">
          <div class="m3-label-xs">${pedidoAtual.badge} • COMUNIDADE PEDINDO AJUDA</div>
          <strong>${pedidoAtual.local} — Bairro ${pedidoAtual.bairro}</strong>
          <div class="m3-body-xs">${pedidoAtual.titulo}</div>
        </div>
        <span class="m3-btn-filled m3-btn-sm">Ver Local no Mapa</span>
      </div>
    ` : ""}

    <div style="display:flex; gap:10px; justify-content:flex-end; flex-wrap:wrap;">
      ${pedidoAtual ? `<button class="m3-btn-tonal" style="width:auto;" onclick="VE.abrirPedidoComunitarioNoMapa(false)">📍 Ir ao Mapa Atender Comunidade</button>` : ""}
      <button class="m3-btn-filled" style="width:auto; padding:10px 24px;" onclick="VE.fecharModalExtracao()">Fechar Balanço do Dia</button>
    </div>
  `;
  modal.classList.add("open");
  renderTudo();
}

export function executarExtracaoLote(qtdTurnos: number, rotulo: string): void {
  const res = engine.executarLote(qtdTurnos, rotulo);
  audioManager.play(res.lucroLiquido >= 0 ? "cash" : "loss");
  addFeed("log", `Fechamento ${rotulo}`, `${res.qtdTurnos} extrações contabilizadas no caixa (Dias ${res.diaInicio}–${res.diaFim}). Resultado: ${res.lucroLiquido >= 0 ? "+" : ""}${fmt(res.lucroLiquido)} (${res.margemPct.toFixed(1)}%).`);
  if (engine.state.nivelCampanha >= 2) {
    (engine.state.autoridades || []).forEach(aut => {
      if (aut.investigacao >= 80 && aut.neutroTurnos === 0) {
        queueCutscene(`inv80_${aut.id}`);
      }
    });
  }

  if (res.levelUp.subiu && res.levelUp.info) {
    addFeed("cupula", `⬆️ ${res.levelUp.info.titulo}`, `Novos sistemas desbloqueados: ${res.levelUp.info.desbloqueia.join(" • ")}!`, () => switchTab("poder"));
    queueCutscene(res.levelUp.novoNivel === 2 ? "nivel_2_policia" : res.levelUp.novoNivel === 3 ? "nivel_3_rivais" : "nivel_4_cupula");
  }
  if (res.entrouCupula) {
    addFeed("cupula", "Convite da Cúpula", "Você ganhou assento na Mesa da Cúpula da RMPA!");
    queueCutscene("cupula_convite");
  }
  if (res.novoPedido) {
    const p = res.novoPedido;
    pendingCommunityAutoMap = true;
    addFeed("social", `📍 Pedido Social • ${p.badge}`, `${p.local} (Bairro ${p.bairro}): ${p.titulo} — Clique para localizar no mapa!`, () => abrirPedidoComunitarioNoMapa(false));
  }

  const modal = document.getElementById("draw-modal")!;
  const box = document.getElementById("draw-modal-content")!;
  const pedidoAtual = engine.state.pedidoComunitarioAtual;

  box.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
      <div>
        <span class="m3-chip-tonal">Fechamento ${rotulo} • ${res.qtdTurnos} Extrações • Dias ${res.diaInicio}–${res.diaFim}</span>
        <h2 class="m3-title-lg" style="margin-top:4px;">Balanço Consolidado da Banca</h2>
      </div>
      <button class="m3-icon-btn" onclick="VE.fecharModalExtracao()"><span class="material-symbols-rounded">close</span></button>
    </div>

    <div class="m3-kpi-grid-4">
      <div class="m3-mini-stat"><span>Turnos Positivos</span><strong class="tone-green">${res.turnosPositivos} / ${res.qtdTurnos}</strong></div>
      <div class="m3-mini-stat"><span>Margem Real</span><strong class="${res.margemPct >= 0 ? "tone-green" : "tone-red"}">${res.margemPct.toFixed(1)}%</strong></div>
      <div class="m3-mini-stat"><span>Batidas Policiais</span><strong class="${res.batidas > 0 ? "tone-red" : ""}">${res.batidas}</strong></div>
      <div class="m3-mini-stat"><span>Derrames</span><strong class="${res.derrames > 0 ? "tone-red" : ""}">${res.derrames}</strong></div>
    </div>

    <div class="m3-receipt-card">
      <div class="m3-receipt-lines">
        <div><span>(+) Arrecadação Bruta Total:</span><span>${fmt(res.arrecadacaoBruta)}</span></div>
        <div><span>(-) Descarga Enviada (Proteção):</span><span>-${fmt(res.descargaEnviada)}</span></div>
        <div><span>(+) Retorno de Descarga (18%):</span><span>+${fmt(res.retornoDescarga)}</span></div>
        ${res.receitaCupula > 0 ? `<div><span>(+) Descarga Recebida (Cúpula 85%):</span><span>+${fmt(res.receitaCupula)}</span></div>` : ""}
        <div><span>(-) Comissões dos Apontadores:</span><span>-${fmt(res.comissaoCambistas)}</span></div>
        <div><span>(-) Folha Equipe &amp; Gerência:</span><span>-${fmt(res.salariosEquipe)}</span></div>
        ${res.caixinhaAssistencia > 0 ? `<div><span>(-) Caixinha de Assistência (1%):</span><span>-${fmt(res.caixinhaAssistencia)}</span></div>` : ""}
        <div><span>(-) Total de Prêmios Pagos:</span><span>-${fmt(res.premiosPagos)}</span></div>
        ${res.desviosEPerdas > 0 ? `<div><span>(-) Desvios Internos / Malotes:</span><span>-${fmt(res.desviosEPerdas)}</span></div>` : ""}
        ${res.multasPoliciais > 0 ? `<div><span>(-) Apreensões Policiais (${res.batidas}x):</span><span>-${fmt(res.multasPoliciais)}</span></div>` : ""}
        ${res.socorroDerrame > 0 ? `<div><span>(+) Empréstimos de Derrame:</span><span>+${fmt(res.socorroDerrame)}</span></div>` : ""}
        <div class="m3-receipt-total ${res.lucroLiquido >= 0 ? "tone-green" : "tone-red"}">
          <span>LUCRO LÍQUIDO DO PERÍODO:</span>
          <span>${res.lucroLiquido >= 0 ? "+" : ""}${fmt(res.lucroLiquido)}</span>
        </div>
        <div class="m3-body-xs m3-muted" style="margin-top:4px;">
          <span>Caixa Vivo: ${fmt(res.caixaInicial)} ➔ <strong>${fmt(res.caixaFinal)}</strong></span>
          <span>Todas as ${res.qtdTurnos} extrações contabilizadas no Livro Caixa ✓</span>
        </div>
      </div>
    </div>

    ${pedidoAtual ? `
      <div class="m3-alert-card" onclick="VE.abrirPedidoComunitarioNoMapa(false)">
        <img src="${pedidoAtual.avatar}" alt="Comunidade" class="m3-avatar-md" />
        <div style="flex:1;">
          <div class="m3-label-xs">${pedidoAtual.badge} • COMUNIDADE AGUARDANDO AJUDA</div>
          <strong>${pedidoAtual.local} — Bairro ${pedidoAtual.bairro}</strong>
          <div class="m3-body-xs">${pedidoAtual.titulo}</div>
        </div>
        <span class="m3-btn-filled m3-btn-sm">Ver Local no Mapa</span>
      </div>
    ` : ""}

    <div style="display:flex; gap:10px; justify-content:flex-end; flex-wrap:wrap;">
      ${pedidoAtual ? `<button class="m3-btn-tonal" style="width:auto;" onclick="VE.abrirPedidoComunitarioNoMapa(false)">📍 Mostrar no Mapa e Atender</button>` : ""}
      <button class="m3-btn-filled" style="width:auto; padding:10px 24px;" onclick="VE.fecharModalExtracao()">Fechar Balanço</button>
    </div>
  `;
  modal.classList.add("open");
  renderTudo();
}

export function fecharModalExtracao(skipAutoMap = false): void {
  document.getElementById("draw-modal")?.classList.remove("open");
  if (pendingCutsceneQueue.length > 0) {
    const goMapAfter = !skipAutoMap && pendingCommunityAutoMap && !!engine.state.pedidoComunitarioAtual;
    if (goMapAfter) pendingCommunityAutoMap = false;
    const nextId = pendingCutsceneQueue.shift()!;
    const played = playQueuedCutsceneById(nextId, () => {
      engine.saveGame();
      if (pendingCutsceneQueue.length > 0) flushNextCutscene();
      else if (goMapAfter && engine.state.pedidoComunitarioAtual) {
        abrirPedidoComunitarioAnimado(false);
      }
    });
    if (played) {
      engine.saveGame();
      return;
    }
  }

  if (!skipAutoMap && pendingCommunityAutoMap && engine.state.pedidoComunitarioAtual) {
    pendingCommunityAutoMap = false;
    abrirPedidoComunitarioAnimado(false);
  }
}

function renderMesa(): void {
  const s = engine.state;
  const calc = engine.calcularExposicaoAtual();

  const slider = document.getElementById("lmax-slider") as HTMLInputElement | null;
  const dynamicMax = Math.max(30000, Math.ceil((s.caixaVivo * 1.2) / 5000) * 5000);
  if (slider) {
    slider.max = String(dynamicMax);
    slider.value = String(Math.min(dynamicMax, s.lMax));
  }

  document.getElementById("lmax-display")!.innerText = fmt(s.lMax);
  document.getElementById("sum-gross")!.innerText = fmt(calc.brutoTotal);
  document.getElementById("sum-dumped")!.innerText = fmt(calc.descargaTotal);
  document.getElementById("sum-cupula-in")!.innerText = fmt(calc.cupulaBrutoTotal);

  const riskEl = document.getElementById("hud-max-risk")!;
  riskEl.innerText = fmt(calc.maxRiscoRetido);
  riskEl.className = "m3-metric-val " + (calc.maxRiscoRetido > s.caixaVivo ? "tone-red" : calc.maxRiscoRetido > s.caixaVivo * 0.55 ? "tone-amber" : "tone-green");

  const grid = document.getElementById("animals-grid")!;
  grid.innerHTML = "";

  calc.detalhes.forEach(d => {
    const animal = ANIMAIS[d.grupo - 1];
    const ratio = d.premioTotalRisco / Math.max(1, s.caixaVivo);
    const riskClass = ratio > 0.85 ? "risk-high" : ratio > 0.40 ? "risk-med" : "";
    const isHot = s.eventoAtual && s.eventoAtual.grupos.includes(animal.g);

    let badges = "";
    if (d.mode === "hold") badges += `<span class="badge-override ov-hold">BANCANDO</span> `;
    if (d.mode === "dump") badges += `<span class="badge-override ov-dump">DESCARGA 100%</span> `;
    if (d.cupulaBruto > 0) badges += `<span class="badge-override ov-cupula">+CÚPULA ${fmt(d.cupulaBruto)}</span>`;

    const dzHtml = animal.dezenas.map(dz => `<span class="bicho-dz">${dz}</span>`).join("");
    const card = document.createElement("div");
    card.className = `bicho-card ${riskClass}`;
    card.onclick = () => alternarOverride(animal.g);
    card.innerHTML = `
      <span class="bicho-num-badge">${String(animal.g).padStart(2, "0")}</span>
      ${isHot ? `<span class="bicho-hot-pill">🔥 PALPITE</span>` : ""}
      <div class="bicho-body">
        <div class="bicho-art"><span class="bicho-emoji">${animal.emoji}</span></div>
        <div class="bicho-dezenas-col">${dzHtml}</div>
      </div>
      <div class="bicho-nameplate">${animal.nome}</div>
      <div class="bicho-stats">
        <div class="bicho-stat-row"><span>Apostas:</span><strong>${fmt(d.bruto)}</strong></div>
        <div class="bicho-stat-row"><span>Descarga:</span><span class="tone-amber">${fmt(d.valorDescarregado)}</span></div>
        <div class="bicho-stat-row"><span>Risco:</span><strong class="${ratio > 0.85 ? "tone-red" : "tone-green"}">${fmt(d.premioTotalRisco)}</strong></div>
        ${badges ? `<div>${badges}</div>` : ""}
      </div>
    `;
    grid.appendChild(card);
  });
}

function renderEquipe(): void {
  const s = engine.state;
  const pontosOwned = s.territorios.filter(t => t.owned);

  const polC = document.getElementById("pol-caixinha")!;
  const polG = document.getElementById("pol-gerente")!;
  polC.innerText = s.politicasRH.caixinha ? "ON" : "OFF";
  polC.className = "m3-status-pill" + (s.politicasRH.caixinha ? " on" : "");
  polG.innerText = s.politicasRH.gerente ? "ON" : "OFF";
  polG.className = "m3-status-pill" + (s.politicasRH.gerente ? " on" : "");

  const cambistas = s.staff.filter(st => st.cargo === "Cambista");
  const totArrec = cambistas.reduce((a, c) => a + (c.financas?.arrecadadoBruto || 0), 0);
  const totCusto = s.staff.reduce((a, c) => a + (c.financas?.custoContratacao || 0) + (c.financas?.salariosPagos || 0) + (c.financas?.comissoesPagas || 0), 0);
  const totPremios = cambistas.reduce((a, c) => a + (c.financas?.premiosAnotados || 0), 0);
  const totLucroAp = cambistas.reduce((a, c) => a + (c.financas?.lucroOperacional || 0), 0);

  document.getElementById("apontadores-kpi-strip")!.innerHTML = `
    <div class="m3-kpi-card"><span class="kpi-label">Apontadores Ativos</span><strong class="kpi-val tone-primary">${cambistas.length}</strong><span class="kpi-sub">${s.staff.length - cambistas.length} motoboy(s) na rota</span></div>
    <div class="m3-kpi-card"><span class="kpi-label">Total Arrecadado (Apontadores)</span><strong class="kpi-val">${fmt(totArrec)}</strong><span class="kpi-sub">Soma dos bilhetes anotados</span></div>
    <div class="m3-kpi-card"><span class="kpi-label">Custo Equipe + Prêmios Anotados</span><strong class="kpi-val tone-amber">${fmt(totCusto)}</strong><span class="kpi-sub">Prêmios que saíram nos talões: <strong class="tone-red">${fmt(totPremios)}</strong></span></div>
    <div class="m3-kpi-card"><span class="kpi-label">Resultado Líquido Apontadores</span><strong class="kpi-val ${totLucroAp >= 0 ? "tone-green" : "tone-red"}">${totLucroAp >= 0 ? "+" : ""}${fmt(totLucroAp)}</strong><span class="kpi-sub">Lucro ou prejuízo operacional acumulado</span></div>
  `;

  document.getElementById("hired-staff-list")!.innerHTML = s.staff.map(st => {
    const f = st.financas || createEmptyStaffFinancas(st.custoContratacao);
    const custoTotal = f.custoContratacao + f.salariosPagos + f.comissoesPagas;
    const ult = f.ultimoTurno;
    const lealdadeEfetiva = engine.getLealdadeEfetiva(st);
    const isCambista = st.cargo === "Cambista";
    const pontoOptions = pontosOwned.map(p => `<option value="${p.id}" ${st.pontoId === p.id ? "selected" : ""}>${p.cidade} (${p.bairro})</option>`).join("");

    return `
      <div class="m3-staff-card">
        <div class="m3-staff-head">
          <div class="m3-staff-avatar"><img src="${st.avatar}" alt="${st.nome}" /></div>
          <div style="flex:1; min-width:0;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong>${st.nome}</strong>
              <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                ${isCambista ? `<span class="m3-chip-tonal ${f.lucroOperacional >= 0 ? "tone-bg-green" : "tone-bg-red"}">${f.lucroOperacional >= 0 ? "LUCRO +" : "PREJUÍZO "}${fmt(f.lucroOperacional)}</span>` : `<span class="m3-chip-tonal">Logística RMPA</span>`}
                ${isCambista && s.nivelCampanha >= 3 ? `<button class="m3-btn-tonal-sm" style="padding:3px 8px; font-size:0.68rem;" onclick="VE.auditarApontadorUI('${st.id}')">🔍 Auditar${s.politicasRH.gerente ? "" : " (R$350)"}</button>` : ""}
                ${st.id !== "st_init" ? `<button class="m3-text-btn-danger" style="padding:3px 8px;" onclick="VE.demitirStaff('${st.id}')">Demitir</button>` : ""}
              </div>
            </div>
            <div class="m3-body-xs m3-muted" style="margin-top:2px;">${isCambista ? "Apontador (Cambista)" : "Motoboy"} • Salário: <strong>${fmt(st.salarioTurno)}/turno</strong> • Contratação: ${fmt(st.custoContratacao)}</div>
            ${isCambista ? `<div style="margin-top:6px; display:flex; align-items:center; gap:6px; flex-wrap:wrap;"><span class="m3-body-xs m3-muted">Ponto:</span><select class="m3-select" onchange="VE.alocarApontador('${st.id}', this.value)">${pontoOptions}</select></div>` : ""}
          </div>
        </div>
        ${isCambista ? `
          <div class="m3-ap-finance-grid">
            <div class="m3-ap-fin-cell"><span>Custo Total</span><strong class="tone-amber">${fmt(custoTotal)}</strong><small>Últ.: ${fmt(ult.custoTurno)}</small></div>
            <div class="m3-ap-fin-cell"><span>Arrecadou</span><strong class="tone-primary">${fmt(f.arrecadadoBruto)}</strong><small>Últ.: ${fmt(ult.arrecadado)}</small></div>
            <div class="m3-ap-fin-cell"><span>Prêmios Anotados</span><strong class="${f.premiosAnotados > 0 ? "tone-red" : ""}">${fmt(f.premiosAnotados)}</strong><small>Últ.: ${fmt(ult.premiosAnotados)}</small></div>
            <div class="m3-ap-fin-cell"><span>Últ. Extração</span><strong class="${ult.lucroTurno >= 0 ? "tone-green" : "tone-red"}">${ult.lucroTurno >= 0 ? "+" : ""}${fmt(ult.lucroTurno)}</strong><small>${f.turnosAtivos} turno(s)</small></div>
          </div>
        ` : `<div class="m3-mini-stat"><span>Custo Acumulado na Rota</span><strong class="tone-amber">${fmt(custoTotal)} (${f.turnosAtivos} turnos ativos)</strong></div>`}
        <div class="m3-attr-row">
          <div class="m3-attr-pill">Lábia <strong>${st.labia}</strong></div>
          <div class="m3-attr-pill">Agil. <strong>${st.agilidade}</strong></div>
          <div class="m3-attr-pill">Leald. <strong>${lealdadeEfetiva}</strong></div>
          <div class="m3-attr-pill">Discr. <strong>${st.discrecao}</strong></div>
        </div>
        <div><span class="m3-trait-chip ${st.traco.tipo}">${st.traco.nome}</span><span class="m3-body-xs m3-muted" style="margin-left:6px;">${st.traco.desc}</span></div>
      </div>
    `;
  }).join("");

  document.getElementById("candidates-list")!.innerHTML = s.candidatos.map(c => {
    const isCambista = c.cargo === "Cambista";
    const opts = pontosOwned.map(p => `<option value="${p.id}">${p.cidade} (${p.bairro})</option>`).join("");
    return `
      <div class="m3-staff-card">
        <div class="m3-staff-head">
          <div class="m3-staff-avatar"><img src="${c.avatar}" alt="${c.nome}" /></div>
          <div style="flex:1; min-width:0;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong>${c.nome}</strong>
              <button class="m3-btn-filled m3-btn-sm" ${s.caixaVivo < c.custoContratacao ? "disabled" : ""} onclick="VE.contratarCandidato('${c.id}')">Contratar (${fmt(c.custoContratacao)})</button>
            </div>
            <div class="m3-body-xs m3-muted" style="margin-top:2px;">${isCambista ? "Apontador (Cambista)" : "Motoboy"} • Salário: <strong>${fmt(c.salarioTurno)}/turno</strong> • Comissão: ${isCambista ? "18% (15% POS)" : "N/A"}</div>
            ${isCambista ? `<div style="margin-top:6px; display:flex; align-items:center; gap:6px;"><span class="m3-body-xs m3-muted">Alocar em:</span><select class="m3-select" id="hire-ponto-${c.id}">${opts}</select></div>` : ""}
          </div>
        </div>
        <div class="m3-attr-row">
          <div class="m3-attr-pill">Lábia <strong>${c.labia}</strong></div>
          <div class="m3-attr-pill">Agil. <strong>${c.agilidade}</strong></div>
          <div class="m3-attr-pill">Leald. <strong>${c.lealdade}</strong></div>
          <div class="m3-attr-pill">Discr. <strong>${c.discrecao}</strong></div>
        </div>
        <div><span class="m3-trait-chip ${c.traco.tipo}">${c.traco.nome}</span><span class="m3-body-xs m3-muted" style="margin-left:6px;">${c.traco.desc}</span></div>
      </div>
    `;
  }).join("");
}

export function setLedgerFilter(f: "todos" | "extracao" | "operacional", btn?: HTMLElement): void {
  ledgerFilter = f;
  document.querySelectorAll("[data-ledger-filter]").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderEstatisticas();
}

function buildEvolutionChartSvg(extracoes: ExtracaoHistoricoItem[]): string {
  if (!extracoes || extracoes.length === 0) {
    return `<div class="m3-body-sm m3-muted" style="text-align:center; padding:36px 12px;">Rode pelo menos 1 extração para gerar o gráfico de evolução patrimonial da banca.</div>`;
  }
  const serie = extracoes.slice(0, 40).reverse();
  const W = 540, H = 210, padL = 56, padR = 14, padT = 18, padB = 28;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const caixas = serie.map(x => x.caixaDepois);
  const minC = Math.min(...caixas, 0);
  const maxC = Math.max(...caixas, 5000);
  const rangeC = Math.max(100, maxC - minC);
  const maxAbsLucro = Math.max(100, ...serie.map(x => Math.abs(x.lucroLiquido)));
  const stepX = serie.length > 1 ? plotW / (serie.length - 1) : plotW / 2;
  const barW = Math.max(4, Math.min(12, plotW / Math.max(serie.length, 6) - 2));

  const pts = serie.map((ex, i) => ({
    cx: padL + (serie.length > 1 ? i * stepX : plotW / 2),
    cy: padT + plotH - ((ex.caixaDepois - minC) / rangeC) * plotH,
    ex
  }));

  const polyPoints = pts.map(p => `${p.cx.toFixed(1)},${p.cy.toFixed(1)}`).join(" ");
  const areaPoints = `${pts[0].cx.toFixed(1)},${padT + plotH} ${polyPoints} ${pts[pts.length - 1].cx.toFixed(1)},${padT + plotH}`;
  const barsHtml = pts.map(p => {
    const hBar = Math.max(3, (Math.abs(p.ex.lucroLiquido) / maxAbsLucro) * (plotH * 0.32));
    return `<rect x="${(p.cx - barW / 2).toFixed(1)}" y="${(padT + plotH - hBar).toFixed(1)}" width="${barW.toFixed(1)}" height="${hBar.toFixed(1)}" rx="2" fill="${p.ex.lucroLiquido >= 0 ? "#188038" : "#B3261E"}" opacity="0.32"><title>Extração #${p.ex.num}: ${fmt(p.ex.lucroLiquido)}</title></rect>`;
  }).join("");
  const dotsHtml = pts.map(p => `<circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="3.2" fill="#0B57D0" stroke="#ffffff" stroke-width="1.2"><title>Extração #${p.ex.num} • Caixa: ${fmt(p.ex.caixaDepois)}</title></circle>`).join("");

  return `
    <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
      <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="var(--md-outline-variant)" stroke-dasharray="3 3" />
      <line x1="${padL}" y1="${padT + plotH / 2}" x2="${W - padR}" y2="${padT + plotH / 2}" stroke="var(--md-outline-variant)" stroke-dasharray="3 3" />
      <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--md-outline)" />
      <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" font-size="9.5" fill="var(--md-on-surface-variant)">${(maxC / 1000).toFixed(1)}k</text>
      <text x="${padL - 6}" y="${padT + plotH / 2 + 3}" text-anchor="end" font-size="9.5" fill="var(--md-on-surface-variant)">${(((maxC + minC) / 2) / 1000).toFixed(1)}k</text>
      <text x="${padL - 6}" y="${padT + plotH + 3}" text-anchor="end" font-size="9.5" fill="var(--md-on-surface-variant)">${(minC / 1000).toFixed(1)}k</text>
      ${barsHtml}
      <polygon points="${areaPoints}" fill="#0B57D0" opacity="0.10" />
      <polyline points="${polyPoints}" fill="none" stroke="#0B57D0" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
      ${dotsHtml}
      <text x="${padL}" y="${H - 6}" font-size="9.5" fill="var(--md-on-surface-variant)">Extração #${serie[0].num}</text>
      <text x="${W - padR}" y="${H - 6}" text-anchor="end" font-size="9.5" fill="var(--md-on-surface-variant)">Extração #${serie[serie.length - 1].num}</text>
    </svg>
  `;
}

function renderEstatisticas(): void {
  const s = engine.state;
  const sb = s.statsBanca;
  const patrimonio = s.caixaVivo + s.saldoLimpo;
  const baseRetidaTotal = Math.max(0, sb.arrecadacaoBrutaTotal - sb.descargaEnviadaTotal) + sb.receitaCupulaTotal;
  const payoutRealPct = baseRetidaTotal > 0 ? (sb.premiosPagosTotal / baseRetidaTotal) * 100 : 0;
  const margemRealPct = sb.arrecadacaoBrutaTotal > 0 ? (sb.lucroLiquidoTotal / sb.arrecadacaoBrutaTotal) * 100 : 0;
  const winRatePct = sb.totalExtracoes > 0 ? (sb.extracoesPositivas / sb.totalExtracoes) * 100 : 0;

  document.getElementById("stats-kpi-grid")!.innerHTML = `
    <div class="m3-kpi-card"><span class="kpi-label">Extrações Contabilizadas</span><strong class="kpi-val tone-primary">${sb.totalExtracoes}</strong><span class="kpi-sub">${sb.extracoesPositivas} lucrativas (${winRatePct.toFixed(0)}%) • ${sb.extracoesNegativas} negativas</span></div>
    <div class="m3-kpi-card"><span class="kpi-label">Arrecadação Bruta Total</span><strong class="kpi-val">${fmt(sb.arrecadacaoBrutaTotal)}</strong><span class="kpi-sub">Descarga enviada: ${fmt(sb.descargaEnviadaTotal)}</span></div>
    <div class="m3-kpi-card"><span class="kpi-label">Prêmios Pagos (Payout Real)</span><strong class="kpi-val tone-red">${fmt(sb.premiosPagosTotal)}</strong><span class="kpi-sub">Payout: <strong>${payoutRealPct.toFixed(1)}%</strong> (Teórico: 54,0%)</span></div>
    <div class="m3-kpi-card"><span class="kpi-label">Lucro Líquido Extrações</span><strong class="kpi-val ${sb.lucroLiquidoTotal >= 0 ? "tone-green" : "tone-red"}">${sb.lucroLiquidoTotal >= 0 ? "+" : ""}${fmt(sb.lucroLiquidoTotal)}</strong><span class="kpi-sub">Margem líquida: <strong>${margemRealPct.toFixed(1)}%</strong></span></div>
    <div class="m3-kpi-card"><span class="kpi-label">Patrimônio Total Atual</span><strong class="kpi-val tone-green">${fmt(patrimonio)}</strong><span class="kpi-sub">Vivo ${fmt(s.caixaVivo)} + Limpo ${fmt(s.saldoLimpo)}</span></div>
    <div class="m3-kpi-card"><span class="kpi-label">Melhor Extração</span><strong class="kpi-val tone-green">${sb.melhorExtracao ? "+" + fmt(sb.melhorExtracao.valor) : "—"}</strong><span class="kpi-sub">${sb.melhorExtracao ? `Dia ${sb.melhorExtracao.dia} • ${sb.melhorExtracao.turno}` : "Sem dados"}</span></div>
    <div class="m3-kpi-card"><span class="kpi-label">Pior Extração</span><strong class="kpi-val tone-red">${sb.piorExtracao ? fmt(sb.piorExtracao.valor) : "—"}</strong><span class="kpi-sub">${sb.piorExtracao ? `Dia ${sb.piorExtracao.dia} • ${sb.piorExtracao.turno}` : "Sem dados"}</span></div>
    <div class="m3-kpi-card"><span class="kpi-label">Ocorrências &amp; Cúpula</span><strong class="kpi-val tone-purple">${fmt(sb.receitaCupulaTotal)}</strong><span class="kpi-sub">Batidas: ${sb.batidasTotal} • Derrames: ${sb.derramesTotal}</span></div>
  `;

  document.getElementById("stats-chart-evolucao")!.innerHTML = buildEvolutionChartSvg(s.historicoExtracoes);
  document.getElementById("stats-dre-box")!.innerHTML = `
    <div class="m3-dre-row"><span>(+) Arrecadação Bruta Própria</span><strong>${fmt(sb.arrecadacaoBrutaTotal)}</strong></div>
    <div class="m3-dre-row"><span>(-) Descarga Enviada (Proteção)</span><span class="tone-amber">-${fmt(sb.descargaEnviadaTotal)}</span></div>
    <div class="m3-dre-row"><span>(+) Retorno de Descarga (18%)</span><span class="tone-green">+${fmt(sb.retornoDescargaTotal)}</span></div>
    <div class="m3-dre-row"><span>(+) Receita Líquida Cúpula (85%)</span><span class="tone-purple">+${fmt(sb.receitaCupulaTotal)}</span></div>
    <div class="m3-dre-row"><span>(-) Comissões dos Apontadores</span><span class="tone-red">-${fmt(sb.comissoesPagasTotal)}</span></div>
    <div class="m3-dre-row"><span>(-) Folha Fixa &amp; Gerência</span><span class="tone-red">-${fmt(sb.salariosPagosTotal)}</span></div>
    <div class="m3-dre-row"><span>(-) Prêmios Pagos aos Apostadores</span><span class="tone-red">-${fmt(sb.premiosPagosTotal)}</span></div>
    <div class="m3-dre-row"><span>(-) Caixinha, Desvios &amp; Apreensões</span><span class="tone-red">-${fmt(sb.caixinhaTotal + sb.desviosEPerdasTotal + sb.multasPoliciaisTotal)}</span></div>
    <div class="m3-dre-row total"><span>(=) Resultado Operacional das Extrações</span><span>${sb.lucroLiquidoTotal >= 0 ? "+" : ""}${fmt(sb.lucroLiquidoTotal)}</span></div>
    <div class="m3-dre-row"><span>Investimentos (Pontos + Fachadas + Equipe)</span><span>-${fmt(sb.gastosExpansao + sb.gastosFachadas + sb.gastosEquipe)}</span></div>
    <div class="m3-dre-row"><span>Ações Comunitárias &amp; Articulação Política</span><span>-${fmt(sb.gastosComunidade + sb.gastosPolitica)}</span></div>
  `;

  const cambistas = s.staff.filter(st => st.cargo === "Cambista");
  document.getElementById("stats-apontadores-table")!.innerHTML = `
    <div class="m3-table-wrap" style="max-height:240px;">
      <table class="m3-table">
        <thead><tr><th>Apontador</th><th style="text-align:right;">Arrecadou</th><th style="text-align:right;">Custo</th><th style="text-align:right;">Prêmios</th><th style="text-align:right;">Lucro/Prejuízo</th></tr></thead>
        <tbody>
          ${cambistas.map(c => {
            const f = c.financas;
            const custo = (f?.custoContratacao || 0) + (f?.salariosPagos || 0) + (f?.comissoesPagas || 0);
            const lucro = f?.lucroOperacional || 0;
            return `<tr><td><div style="display:flex; align-items:center; gap:8px;"><img src="${c.avatar}" class="m3-avatar-sm" alt="${c.nome}" /><strong>${c.nome}</strong></div></td><td style="text-align:right;">${fmt(f?.arrecadadoBruto || 0)}</td><td style="text-align:right;" class="tone-amber">${fmt(custo)}</td><td style="text-align:right;" class="tone-red">${fmt(f?.premiosAnotados || 0)}</td><td style="text-align:right;"><strong class="${lucro >= 0 ? "tone-green" : "tone-red"}">${lucro >= 0 ? "+" : ""}${fmt(lucro)}</strong></td></tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;

  const topBichos = [...sb.bichosStats].sort((a, b) => b.premiosPagos - a.premiosPagos || b.sorteiosTotal - a.sorteiosTotal).slice(0, 6);
  document.getElementById("stats-bichos-box")!.innerHTML = topBichos.every(b => b.sorteiosTotal === 0)
    ? `<div class="m3-body-sm m3-muted">Nenhum sorteio registrado ainda.</div>`
    : `<div class="m3-stack-sm">${topBichos.map(b => `<div class="m3-bicho-rank-row"><div style="display:flex; align-items:center; gap:8px;"><span style="font-size:1.25rem;">${b.emoji}</span><div><strong>${String(b.g).padStart(2, "0")} • ${b.nome}</strong><div class="m3-body-xs m3-muted">${b.sorteiosTotal} sorteio(s) (${b.sorteiosCabeca} na cabeça)</div></div></div><div style="text-align:right;"><strong class="tone-red">${fmt(b.premiosPagos)}</strong><div class="m3-body-xs m3-muted">Arrec.: ${fmt(b.arrecadado)}</div></div></div>`).join("")}</div>`;

  const rows = s.livroCaixa.filter(item => ledgerFilter === "extracao" ? item.tipo === "extracao" : ledgerFilter === "operacional" ? item.tipo !== "extracao" : true);
  document.getElementById("stats-ledger-table")!.innerHTML = `
    <table class="m3-table">
      <thead><tr><th>#</th><th>Dia / Turno</th><th>Categoria</th><th>Descrição</th><th style="text-align:right;">Mov. Vivo</th><th style="text-align:right;">Mov. Limpo</th><th style="text-align:right;">Caixa Vivo Após</th></tr></thead>
      <tbody>
        ${rows.slice(0, 120).map(item => `<tr><td class="m3-mono-xs">#${item.seq}</td><td>Dia ${item.dia} • ${item.turno}</td><td><span class="m3-chip-tonal">${item.tipo.toUpperCase()}</span></td><td>${item.descricao}</td><td style="text-align:right;" class="${item.deltaVivo > 0 ? "tone-green" : item.deltaVivo < 0 ? "tone-red" : "m3-muted"}"><strong>${item.deltaVivo > 0 ? "+" : ""}${fmt(item.deltaVivo)}</strong></td><td style="text-align:right;" class="${item.deltaLimpo > 0 ? "tone-green" : item.deltaLimpo < 0 ? "tone-red" : "m3-muted"}">${item.deltaLimpo !== 0 ? (item.deltaLimpo > 0 ? "+" : "") + fmt(item.deltaLimpo) : "—"}</td><td style="text-align:right;"><strong>${fmt(item.caixaVivoDepois)}</strong></td></tr>`).join("")}
      </tbody>
    </table>
  `;
}

function renderCupula(): void {
  const s = engine.state;
  const statusDesc = document.getElementById("cupula-status-desc")!;
  const intakeStatus = document.getElementById("cupula-intake-status")!;
  const btnIntake = document.getElementById("btn-toggle-intake") as HTMLButtonElement;
  const lblIntake = document.getElementById("lbl-toggle-intake")!;
  const btnFundo = document.getElementById("btn-fundo-mutuo") as HTMLButtonElement;
  const actionsTop = document.getElementById("cupula-actions-top")!;

  if (!s.membroCupula) {
    statusDesc.innerHTML = `Conquiste pelo menos <strong>3 pontos na RMPA</strong> ou acumule <strong>R$ 25.000 em patrimônio</strong> para ganhar assento na Mesa da Cúpula.`;
    intakeStatus.innerText = "Bloqueada (Fora da Cúpula)";
    btnIntake.disabled = true;
    btnFundo.disabled = true;
    actionsTop.innerHTML = "";
  } else {
    statusDesc.innerHTML = `Assento oficial confirmado! Patente: <strong>${engine.getBossRank()}</strong> • Prestígio: <strong>${Math.round(s.prestigioCupula)}/100</strong>.`;
    intakeStatus.innerHTML = s.cupulaIntakeAtivo
      ? `<span class="tone-green">● ATIVA (Recebendo descarga externa — margem líquida 85%)</span>`
      : `<span class="tone-amber">● PAUSADA (Operando apenas apostas próprias)</span>`;
    btnIntake.disabled = false;
    lblIntake.innerText = s.cupulaIntakeAtivo ? "DESATIVAR" : "ATIVAR";
    btnFundo.disabled = s.caixaVivo < 5000;
    actionsTop.innerHTML = `<button class="m3-btn-filled m3-btn-sm" ${s.prestigioCupula < 30 ? "disabled" : ""} onclick="VE.neutralizarRivalCupula()"><span>⚖️ Arbitrar Rival (-30 Prestígio)</span><strong>+12 Cred.</strong></button>`;
  }

  document.getElementById("cupula-members-list")!.innerHTML = MEMBROS_CUPULA.map(m => `
    <div class="m3-list-row">
      <div style="display:flex; align-items:center; gap:10px; min-width:0;">
        <img src="${getUniqueAvatar(m.nome)}" alt="${m.nome}" class="m3-avatar-md" />
        <div style="min-width:0;"><strong>${m.nome}</strong><div class="m3-body-xs m3-muted">${m.eixo}</div></div>
      </div>
      <div style="text-align:right; flex-shrink:0;"><strong class="tone-purple">Prestígio ${m.prestigio}</strong><div class="m3-body-xs m3-muted">${m.status}</div></div>
    </div>
  `).join("");
}

function renderGestao(): void {
  const s = engine.state;
  document.getElementById("community-val")!.innerText = `${Math.round(s.comunidade)} / 100`;

  document.getElementById("facades-list")!.innerHTML = s.fachadas.map(f => {
    if (!f.owned) {
      return `<div class="m3-staff-card"><div style="display:flex; justify-content:space-between; align-items:center;"><strong>${f.nome}</strong><strong class="tone-amber">${fmt(f.custo)}</strong></div><div class="m3-body-xs m3-muted">Esquenta até ${fmt(f.cap)}/vez • Taxa operacional: ${(f.taxa * 100).toFixed(0)}%</div><button class="m3-btn-filled" ${s.caixaVivo < f.custo ? "disabled" : ""} onclick="VE.comprarFachada('${f.id}')"><span>Adquirir Fachada (Caixa Vivo)</span><strong>Comprar</strong></button></div>`;
    }
    const val = Math.min(f.cap, s.caixaVivo);
    const limpo = val * (1 - f.taxa);
    return `<div class="m3-staff-card"><div style="display:flex; justify-content:space-between; align-items:center;"><strong>✅ ${f.nome}</strong><span class="m3-chip-tonal tone-bg-green">Ativa</span></div><button class="m3-btn-tonal" ${val < 100 ? "disabled" : ""} onclick="VE.lavarDinheiro('${f.id}')"><span>Esquentar ${fmt(val)} Vivo ➔</span><strong class="tone-green">+${fmt(limpo)} Limpo</strong></button></div>`;
  }).join("");

  const histEl = document.getElementById("social-history-list");
  if (histEl) {
    histEl.innerHTML = s.pedidosResolvidos.length === 0
      ? `<div class="m3-body-xs m3-muted">Nenhuma liderança atendida ainda. Clique em "Ver Pedido no Mapa" para localizar a comunidade.</div>`
      : s.pedidosResolvidos.slice(0, 8).map((h, idx) => `
          <div class="m3-list-row clickable" onclick="VE.verHistoricoComunidadeNoMapa(${idx})" title="Clique para ver o local exato no Mapa da RMPA">
            <div style="display:flex; align-items:center; gap:10px; min-width:0;">
              <img src="${h.avatar}" alt="${h.categoria}" class="m3-avatar-sm" />
              <div style="min-width:0;"><strong style="font-size:0.8rem;">📍 ${h.local}</strong><div class="m3-body-xs m3-muted">${h.titulo} (Dia ${h.dia})</div></div>
            </div>
            <span class="m3-chip-tonal ${h.status === "Recusado" ? "tone-bg-red" : "tone-bg-green"}">${h.status}</span>
          </div>
        `).join("");
  }
}

export function subirSkillRPG(skill: RpgSkillKey): void {
  const p = engine.state.perfil;
  if (!p || p.pontosSkill <= 0 || (p.skills[skill] || 1) >= 10) return;
  p.skills[skill] = (p.skills[skill] || 1) + 1;
  p.pontosSkill -= 1;
  audioManager.play("levelUp");
  engine.gerarDemandaTurno(true);
  engine.saveGame();
  renderTudo();
  toast(`⬆️ Skill evoluída! Pontos restantes: ${p.pontosSkill}.`);
}

export function trocarAvatarPerfil(src: string): void {
  if (!engine.state.perfil) return;
  engine.state.perfil.avatar = src;
  audioManager.play("click");
  engine.saveGame();
  renderTudo();
  toast("Avatar do chefe atualizado!");
}

export function renderTudo(): void {
  const s = engine.state;
  const pontosCount = s.territorios.filter(t => t.owned).length;
  const nomeBanca = s.perfil?.nomeBanca || "Banca Forte";
  const nomeChefe = s.perfil?.nome || "Chefe";
  const avatarChefe = s.perfil?.avatar || "/avatars/avatar_bicheiro.png";

  document.title = `${nomeBanca} — Império da RMPA`;
  const h1 = document.getElementById("hud-banca-title");
  if (h1) h1.innerText = nomeBanca;
  const signTop = document.getElementById("mesa-banca-sign");
  if (signTop) signTop.innerText = `${nomeBanca.toUpperCase()} • DESCARGA`;
  const bossImg1 = document.getElementById("hud-boss-avatar-img") as HTMLImageElement | null;
  if (bossImg1) bossImg1.src = avatarChefe;
  const bossImg2 = document.getElementById("cupula-boss-avatar-img") as HTMLImageElement | null;
  if (bossImg2) bossImg2.src = avatarChefe;

  document.getElementById("boss-rank-badge")!.innerText = `${nomeChefe} • ${engine.getBossRank()}`;
  document.getElementById("hud-subtitle")!.innerText = `Dia ${s.dia} • ${TURNOS[s.turnoIdx]} • ${pontosCount} Ponto(s) • ${s.staff.length} Equipe`;
  document.getElementById("hud-cash")!.innerText = fmt(s.caixaVivo);
  document.getElementById("hud-clean")!.innerText = fmt(s.saldoLimpo);
  document.getElementById("hud-cred")!.innerText = `${Math.round(s.credibilidade)} / 100`;
  document.getElementById("hud-cupula")!.innerText = s.membroCupula ? `${Math.round(s.prestigioCupula)} / 100` : "Fora";

  const heatEl = document.getElementById("hud-heat")!;
  heatEl.innerText = `${Math.round(s.calor)}%`;
  heatEl.className = "m3-metric-val " + (s.calor >= 70 ? "tone-red" : s.calor >= 40 ? "tone-amber" : "tone-green");
  audioManager.setTensionMode(s.calor >= 65);

  const socialBtn = document.getElementById("btn-social-hud")!;
  const socialLbl = document.getElementById("btn-social-hud-label")!;
  if (s.pedidoComunitarioAtual) {
    socialBtn.classList.add("visible");
    socialLbl.innerText = `📍 ${s.pedidoComunitarioAtual.bairro}!`;
  } else {
    socialBtn.classList.remove("visible");
  }

  const lvlChip = document.getElementById("hud-level-chip");
  if (lvlChip) lvlChip.innerText = `Nível ${s.nivelCampanha || 1}`;
  const navLvl = document.getElementById("nav-level-badge");
  if (navLvl) navLvl.innerText = `N${s.nivelCampanha || 1}`;
  const navSkill = document.getElementById("nav-skill-badge");
  const saasDot = document.getElementById("saas-menu-dot");
  const skillPts = s.perfil?.pontosSkill || 0;
  if (navSkill) {
    navSkill.style.display = skillPts > 0 ? "inline-flex" : "none";
    navSkill.innerText = `+${skillPts}`;
  }
  if (saasDot) {
    saasDot.style.display = skillPts > 0 ? "inline-block" : "none";
  }

  renderMesa();
  sistemasUi.renderMesaSpecialBanners();
  renderMapa();
  renderEquipe();
  renderEstatisticas();
  sistemasUi.renderPoderView();
  renderCupula();
  renderGestao();
  renderPerfilView(renderTudo, toast);
}

export async function sairConta(): Promise<void> {
  if (!confirm("Deseja sair da sua conta agora?")) return;
  try {
    await logoutUser();
    updateAccountMenuUI();
    switchTab("mesa");
    openAuthOverlay("Você saiu da conta com segurança.");
  } catch (err) {
    toast(translateFirebaseError(err));
  }
}

function updateAccountMenuUI(): void {
  const user = getCurrentUser();
  const isAdmin = isMasterAdminUser(user);
  const chip = document.getElementById("saas-account-chip");
  const avatar = document.getElementById("saas-account-avatar") as HTMLImageElement | null;
  const nameEl = document.getElementById("saas-account-name");
  const emailEl = document.getElementById("saas-account-email");
  const adminBtn = document.getElementById("nav-btn-admin");
  const logoutBtn = document.getElementById("btn-saas-logout");

  if (chip) chip.style.display = user ? "flex" : "none";
  if (logoutBtn) logoutBtn.style.display = user ? "inline-flex" : "none";
  if (adminBtn) adminBtn.style.display = isAdmin ? "inline-flex" : "none";

  if (user) {
    if (avatar) avatar.src = user.photoURL || engine.state.perfil?.avatar || "/avatars/avatar_bicheiro.png";
    if (nameEl) nameEl.innerText = (isAdmin ? "👑 " : "") + (user.displayName || engine.state.perfil?.nome || "Jogador");
    if (emailEl) emailEl.innerText = user.email || "";
  }
}

export function confirmarReset(): void {
  if (confirm("Deseja reiniciar a campanha do Dia 1 e montar um novo personagem RPG?")) {
    engine.resetGame();
    document.getElementById("feed-list")!.innerHTML = "";
    renderTudo();
    openProfileSetupModal(() => {
      const cidade = engine.state.territorios.find(t => t.id === engine.state.perfil.territorioInicialId)?.cidade || "Sapucaia do Sul";
      addFeed("log", "Nova Campanha", `${engine.state.perfil.nome} fundou a ${engine.state.perfil.nomeBanca} em ${cidade} com R$ 4.500 em caixa vivo.`);
      toast(`Campanha iniciada em ${cidade}!`);
      renderTudo();
      cutscenePlayer.playById("intro_sapucaia", engine.state, { force: true });
      engine.saveGame();
    });
  }
}

export function bootstrapApp(): Record<string, unknown> {
  try {
    const savedTheme = (localStorage.getItem("ve_m3_theme") as "light" | "dark") || "light";
    applyTheme(savedTheme);
    const savedSide = localStorage.getItem("ve_sidebar_collapsed");
    applySidebarState(savedSide !== null ? savedSide === "1" : window.innerWidth <= 1366);
  } catch {}

  const loaded = engine.loadGame();
  if (!loaded) {
    engine.atualizarCandidatos(false);
    engine.gerarDemandaTurno(true);
    addFeed("log", "Início da Operação", "Você abriu seu primeiro ponto em Sapucaia do Sul com R$ 4.500. Acompanhe o Livro dos Sonhos, gerencie os apontadores e expanda pela RMPA!");
  } else {
    addFeed("log", "Campanha Carregada", `Retomando operação no Dia ${engine.state.dia} (${engine.getBossRank()}).`);
  }

  const si = document.getElementById("sfx-icon");
  if (si && audioManager.isMuted()) si.innerText = "volume_off";
  const mi = document.getElementById("music-icon");
  if (mi) mi.innerText = audioManager.isMusicMuted() ? "music_off" : "music_note";
  const vi = document.getElementById("voice-icon");
  if (vi) vi.innerText = audioManager.isVoiceMuted() ? "voice_over_off" : "record_voice_over";

  renderTudo();

  // Menu SaaS auto-recolhível: fecha ao clicar fora, pressionar Esc ou sair com o mouse no desktop
  const saasAnchor = document.getElementById("saas-menu-anchor");
  if (saasAnchor) {
    saasAnchor.addEventListener("pointerenter", (ev: PointerEvent) => {
      if (ev.pointerType !== "mouse" || window.innerWidth <= 900) return;
      if (saasMenuCloseTimer !== null) {
        window.clearTimeout(saasMenuCloseTimer);
        saasMenuCloseTimer = null;
      }
      if (!saasAnchor.classList.contains("open")) {
        saasMenuOpenedByHoverAt = Date.now();
        openSaasMenu();
      }
    });
    saasAnchor.addEventListener("pointerleave", (ev: PointerEvent) => {
      if (ev.pointerType !== "mouse" || window.innerWidth <= 900) return;
      if (saasMenuCloseTimer !== null) window.clearTimeout(saasMenuCloseTimer);
      saasMenuCloseTimer = window.setTimeout(() => {
        closeSaasMenu();
      }, 260);
    });
  }
  document.addEventListener("click", (ev: MouseEvent) => {
    const anchor = document.getElementById("saas-menu-anchor");
    if (!anchor || !anchor.classList.contains("open")) return;
    if (!anchor.contains(ev.target as Node)) closeSaasMenu();
  });
  window.addEventListener("keydown", (ev: KeyboardEvent) => {
    if (ev.key === "Escape") closeSaasMenu();
  });

  // Inicia trilha ambiente suave no primeiro clique do usuário após o vídeo de abertura
  const unlockAudioOnce = () => {
    if (isIntroVideoOpen()) return;
    if (!audioManager.isMuted() && !audioManager.isMusicMuted()) audioManager.startAmbientLoop();
    window.removeEventListener("pointerdown", unlockAudioOnce);
  };
  window.addEventListener("pointerdown", unlockAudioOnce);

  // Conecta sincronização automática na nuvem (Firestore) sempre que o estado for salvo
  engine.onSaveListener = (st) => {
    scheduleCloudSync(st);
  };

  // Ao abrir o jogo, toca o vídeo de abertura em tela cheia e em seguida libera Login (Firebase) -> Perfil RPG / Jogo
  const launchCampaignEntry = (hasSavedCampaign: boolean) => {
    if (!hasSavedCampaign || !engine.state.perfil?.criado) {
      setTimeout(() => {
        openProfileSetupModal(() => {
          const cidade = engine.state.territorios.find(t => t.id === engine.state.perfil.territorioInicialId)?.cidade || "Sapucaia do Sul";
          addFeed("log", "Nova Banca Fundada", `${engine.state.perfil.nome} abriu a ${engine.state.perfil.nomeBanca} em ${cidade} com R$ 4.500.`);
          renderTudo();
          cutscenePlayer.playById("intro_sapucaia", engine.state, {
            onComplete: () => engine.saveGame()
          });
        });
      }, 150);
    } else if (!engine.state.cutscenesVistas.includes("intro_sapucaia")) {
      setTimeout(() => {
        cutscenePlayer.playById("intro_sapucaia", engine.state, {
          onComplete: () => engine.saveGame()
        });
      }, 150);
    }
  };

  const startAuthFlow = () => {
    if (!isFirebaseReady()) {
      openAuthOverlay();
      return;
    }

    let lastHandledUid: string | null = null;
    subscribeAuth(async (user) => {
      updateAccountMenuUI();
      if (!user) {
        lastHandledUid = null;
        openAuthOverlay();
        return;
      }
      if (lastHandledUid === user.uid) return;
      lastHandledUid = user.uid;

      try {
        engine.setUserStorageScope(user.uid);
        const loadedLocal = engine.loadGame();
        const profile = await ensureUserDocument(user, engine.state);
        updateAccountMenuUI();

        if (profile.status !== "active" && !isMasterAdminUser(user)) {
          showAccountBlockedOverlay(profile);
          return;
        }

        closeAuthOverlay();

        // Verifica se o Administrador Mestre disparou reset remoto desta conta
        const nonceKey = `ve_reset_nonce_${user.uid}`;
        const localNonce = Number(localStorage.getItem(nonceKey) || "0");
        const remoteNonce = Number(profile.forceResetNonce || 0);
        let hasCampaign = loadedLocal;

        if (remoteNonce > localNonce) {
          localStorage.setItem(nonceKey, String(remoteNonce));
          engine.resetGame();
          hasCampaign = false;
          toast("Sua campanha foi reiniciada pela administração.");
        } else {
          const cloudSave = await loadCloudSave(user);
          if (cloudSave && engine.importState(cloudSave)) {
            hasCampaign = true;
          } else if (!loadedLocal) {
            engine.resetGame();
            hasCampaign = false;
          }
        }

        renderTudo();
        if (isMasterAdminUser(user)) {
          renderMasterAdminView(toast);
        }
        launchCampaignEntry(hasCampaign);
      } catch (err) {
        lastHandledUid = null;
        openAuthOverlay(translateFirebaseError(err));
      }
    });
  };

  playIntroVideo(startAuthFlow);

  return {
    get state() { return engine.state; },
    fmt,
    toast,
    switchTab,
    openSaasMenu,
    closeSaasMenu,
    toggleSaasMenu,
    toggleTheme,
    toggleSidebar,
    subirSkillRPG,
    trocarAvatarPerfil,
    abrirCriacaoPerfil: () => openProfileSetupModal(() => renderTudo()),
    verVideoAbertura: () => playIntroVideo(),
    sairConta,
    abrirPainelMestre: () => switchTab("admin"),
    atualizarLMax,
    alternarOverride,
    comprarTerritorio,
    upgradePos,
    contratarCandidato,
    alocarApontador,
    demitirStaff,
    buscarCandidatosUI,
    togglePoliticaRH,
    toggleCupulaIntake,
    contribuirFundoMutuo,
    neutralizarRivalCupula,
    comprarFachada,
    lavarDinheiro,
    acaoPolitica,
    abrirPedidoComunitarioAnimado,
    abrirPedidoComunitarioNoMapa,
    abrirModalComunitario: abrirPedidoComunitarioAnimado,
    verHistoricoComunidadeNoMapa,
    responderPedidoComunitario,
    executarExtracaoUnica,
    executarExtracaoDiariaUI,
    executarExtracaoLote,
    fecharModalExtracao,
    setLedgerFilter,
    confirmarReset,
    renderTudo,
    // Map exports
    setMapLayer,
    toggleMapOverlay,
    focusMapAxis,
    zoomMap,
    selecionarTerritorio,
    limparPinComunitarioMapa,
    // Sistemas & Cutscenes UI exports
    ...sistemasUi
  };
}
