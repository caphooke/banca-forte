import { audioManager } from "../audio/audioManager";
import { engine, fmt } from "../core/engine";
import { TERRITORIOS_INIT } from "../data/territorios";
import type { RpgSkillKey, RpgSkills } from "../types/game";
import { calcSkillBonus, SKILL_META } from "./diceRoller";

export const AVATAR_CHOICES: Array<{ label: string; src: string }> = [
  { label: "Chefe Clássico", src: "/avatars/avatar_bicheiro.png" },
  { label: "Empresária", src: "/avatars/avatar_carmem.png" },
  { label: "Estrategista", src: "/avatars/avatar_st_rafaela.png" },
  { label: "Brabo da BR", src: "/avatars/avatar_alemao.png" },
  { label: "Negociador", src: "/avatars/avatar_turco.png" },
  { label: "Líder ZN", src: "/avatars/avatar_st_duda.png" },
  { label: "Lábia Fina", src: "/avatars/avatar_st_sandro.png" },
  { label: "Dona da Banca", src: "/avatars/avatar_st_marlene.png" },
  { label: "Jovem da Rua", src: "/avatars/avatar_st_kiko.png" },
  { label: "Rota 116", src: "/avatars/avatar_st_dinho.png" },
  { label: "Veterano", src: "/avatars/avatar_comendador.png" },
  { label: "Empreendedora", src: "/avatars/avatar_ong_banco.png" }
];

const SKILL_KEYS: RpgSkillKey[] = ["labia", "intimidacao", "carisma", "malandragem", "gestao"];

let setupOverlay: HTMLElement | null = null;

/**
 * Abre o Modal de Introdução & Criação de Perfil RPG (novo jogo / reiniciar).
 * Permite escolher Avatar HQ, Nome do Personagem, Nome da Banca, Território Inicial (EXCLUINDO Porto Alegre)
 * e distribuir os 5 pontos iniciais de Skills RPG.
 */
export function openProfileSetupModal(onComplete: () => void): void {
  if (!setupOverlay) {
    setupOverlay = document.createElement("div");
    setupOverlay.id = "ve-profile-setup-overlay";
    setupOverlay.className = "rpg-setup-overlay";
    document.body.appendChild(setupOverlay);
  }

  const draft = {
    nome: engine.state.perfil?.nome || "Chefe",
    nomeBanca: engine.state.perfil?.nomeBanca || "Banca Forte",
    avatar: engine.state.perfil?.avatar || "/avatars/avatar_bicheiro.png",
    territorioInicialId: "sapucaia",
    pontosSkill: 5,
    skills: { labia: 1, intimidacao: 1, carisma: 1, malandragem: 1, gestao: 1 } as RpgSkills
  };

  // Apenas cidades da RMPA FORA de Porto Alegre podem ser escolhidas para começar!
  const cidadesPermitidas = TERRITORIOS_INIT.filter(t => t.municipioId !== "porto_alegre");

  const renderSetup = () => {
    if (!setupOverlay) return;

    const avatarsHtml = AVATAR_CHOICES.map(a => `
      <button type="button" class="rpg-avatar-opt ${draft.avatar === a.src ? "selected" : ""}" data-avatar="${a.src}" title="${a.label}">
        <img src="${a.src}" alt="${a.label}" />
      </button>
    `).join("");

    const citiesHtml = cidadesPermitidas.map(t => `
      <button type="button" class="rpg-city-btn ${draft.territorioInicialId === t.id ? "selected" : ""}" data-city="${t.id}">
        <strong style="font-size:0.78rem;">📍 ${t.cidade}</strong>
        <span style="font-size:0.66rem; opacity:0.82;">${t.nome} • ${t.comercios[0]?.nome || "Ponto Inicial"}</span>
      </button>
    `).join("") + `
      <button type="button" class="rpg-city-btn locked" disabled title="Porto Alegre só pode ser conquistada durante a campanha!">
        <strong style="font-size:0.78rem;">🚫 Porto Alegre (Bloqueada no Início)</strong>
        <span style="font-size:0.66rem;">Conquiste expandindo pela Região Metropolitana!</span>
      </button>
    `;

    const skillsHtml = SKILL_KEYS.map(key => {
      const m = SKILL_META[key];
      const val = draft.skills[key];
      return `
        <div class="rpg-skill-row">
          <div style="min-width:0; flex:1;">
            <div style="display:flex; align-items:center; gap:6px;">
              <span class="material-symbols-rounded" style="font-size:17px; color:${m.cor};">${m.icone}</span>
              <strong style="font-size:0.8rem;">${m.nome}</strong>
              <span class="m3-chip-tonal" style="font-size:0.64rem;">Dado +${calcSkillBonus(val)}</span>
            </div>
            <div class="m3-body-xs m3-muted">${m.desc}</div>
          </div>
          <div class="rpg-skill-stepper">
            <button type="button" class="rpg-step-btn" data-skill-dec="${key}" ${val <= 1 ? "disabled" : ""}>−</button>
            <span class="rpg-skill-val">${val}</span>
            <button type="button" class="rpg-step-btn" data-skill-inc="${key}" ${draft.pontosSkill <= 0 || val >= 10 ? "disabled" : ""}>+</button>
          </div>
        </div>
      `;
    }).join("");

    setupOverlay.innerHTML = `
      <div class="rpg-setup-box">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
          <div>
            <span class="rpg-dice-tag">🎲 NOVA CAMPANHA RPG • RMPA</span>
            <h2 class="rpg-dice-title" style="margin-top:4px;">Monte Seu Personagem &amp; Sua Banca</h2>
            <p class="m3-body-xs m3-muted">Escolha seu rosto HQ, nome, nome da banca, cidade inicial na Região Metropolitana (fora de Porto Alegre) e distribua seus 5 pontos iniciais de Skills RPG.</p>
          </div>
          <img src="${draft.avatar}" alt="Seu Avatar" class="m3-avatar-lg" style="width:68px; height:68px;" />
        </div>

        <div class="rpg-setup-grid">
          <div class="m3-stack-sm">
            <div class="rpg-input-row">
              <div class="rpg-field">
                <label for="rpg-in-nome">Nome do Seu Personagem</label>
                <input id="rpg-in-nome" type="text" maxlength="28" value="${draft.nome.replace(/"/g, "&quot;")}" placeholder="Ex.: Gerson, Patrão, Carla..." />
              </div>
              <div class="rpg-field">
                <label for="rpg-in-banca">Nome da Sua Banca</label>
                <input id="rpg-in-banca" type="text" maxlength="28" value="${draft.nomeBanca.replace(/"/g, "&quot;")}" placeholder="Ex.: Banca Forte, Banca do Sul..." />
              </div>
            </div>

            <div>
              <div class="m3-section-sub" style="margin-bottom:6px;">1. Escolha Seu Avatar HQ</div>
              <div class="rpg-avatar-picker">${avatarsHtml}</div>
            </div>

            <div>
              <div class="m3-section-sub" style="margin-bottom:6px;">2. Cidade Inicial na RMPA (Porto Alegre excluída)</div>
              <div class="rpg-city-grid">${citiesHtml}</div>
            </div>
          </div>

          <div class="m3-stack-sm">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="m3-section-sub">3. Ficha de Skills RPG (Dados 2d6)</span>
              <span class="m3-chip-tonal ${draft.pontosSkill > 0 ? "tone-bg-green" : ""}">Pontos livres: <strong>${draft.pontosSkill}</strong></span>
            </div>
            ${skillsHtml}
            <div class="m3-surface-note m3-body-xs">
              💡 A cada <strong>Nível de Campanha</strong> que você avançar (Nível 2, 3 e 4), você ganha <strong>+3 Pontos de Skill</strong> para evoluir seu personagem!
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; align-items:center; gap:10px; flex-wrap:wrap; border-top:2px solid var(--hq-ink); padding-top:12px;">
          <span class="m3-body-xs m3-muted">Início com R$ 4.500 em caixa vivo • ${cidadesPermitidas.find(c => c.id === draft.territorioInicialId)?.cidade || "Sapucaia do Sul"}</span>
          <button type="button" class="m3-btn-filled m3-btn-success" id="rpg-btn-start-game" style="width:auto; padding:11px 24px;">
            <span>🎲 Começar Campanha na RMPA</span>
          </button>
        </div>
      </div>
    `;

    // Bind events
    const inNome = setupOverlay.querySelector("#rpg-in-nome") as HTMLInputElement;
    const inBanca = setupOverlay.querySelector("#rpg-in-banca") as HTMLInputElement;
    inNome?.addEventListener("input", () => { draft.nome = inNome.value; });
    inBanca?.addEventListener("input", () => { draft.nomeBanca = inBanca.value; });

    setupOverlay.querySelectorAll<HTMLButtonElement>("[data-avatar]").forEach(btn => {
      btn.addEventListener("click", () => {
        draft.avatar = btn.dataset.avatar || draft.avatar;
        audioManager.play("click");
        renderSetup();
      });
    });

    setupOverlay.querySelectorAll<HTMLButtonElement>("[data-city]").forEach(btn => {
      btn.addEventListener("click", () => {
        draft.territorioInicialId = btn.dataset.city || "sapucaia";
        audioManager.play("click");
        renderSetup();
      });
    });

    setupOverlay.querySelectorAll<HTMLButtonElement>("[data-skill-inc]").forEach(btn => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.skillInc as RpgSkillKey;
        if (draft.pontosSkill > 0 && draft.skills[k] < 10) {
          draft.skills[k]++;
          draft.pontosSkill--;
          audioManager.play("click");
          renderSetup();
        }
      });
    });

    setupOverlay.querySelectorAll<HTMLButtonElement>("[data-skill-dec]").forEach(btn => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.skillDec as RpgSkillKey;
        if (draft.skills[k] > 1) {
          draft.skills[k]--;
          draft.pontosSkill++;
          audioManager.play("click");
          renderSetup();
        }
      });
    });

    setupOverlay.querySelector("#rpg-btn-start-game")?.addEventListener("click", () => {
      engine.aplicarPerfilInicial({
        nome: draft.nome,
        nomeBanca: draft.nomeBanca,
        avatar: draft.avatar,
        territorioInicialId: draft.territorioInicialId,
        skills: draft.skills,
        pontosSkill: draft.pontosSkill
      });
      audioManager.play("levelUp");
      setupOverlay?.classList.remove("open");
      onComplete();
    });
  };

  renderSetup();
  setupOverlay.classList.add("open");
}

/**
 * Renderiza a aba "Perfil & Skills RPG" dentro do jogo para gastar pontos ganhos a cada nível,
 * trocar nome/banca/avatar e consultar o histórico de rolagens 2d6.
 */
export function renderPerfilView(onChanged: () => void, toast: (msg: string) => void): void {
  const root = document.getElementById("perfil-view-root");
  if (!root) return;
  const s = engine.state;
  const p = s.perfil;
  const cidadeInit = s.territorios.find(t => t.id === p.territorioInicialId)?.cidade || "Sapucaia do Sul";

  const skillsHtml = SKILL_KEYS.map(key => {
    const m = SKILL_META[key];
    const val = p.skills[key] || 1;
    const bonus = calcSkillBonus(val);
    return `
      <div class="rpg-skill-row">
        <div style="min-width:0; flex:1;">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span class="material-symbols-rounded" style="font-size:18px; color:${m.cor};">${m.icone}</span>
            <strong>${m.nome}</strong>
            <span class="m3-chip-tonal">Nível ${val} / 10</span>
            <span class="m3-chip-tonal tone-bg-green">Dado +${bonus}</span>
          </div>
          <div class="m3-body-xs m3-muted" style="margin-top:2px;">${m.desc}</div>
          <div class="m3-prog-track"><div class="m3-prog-fill" style="width:${val * 10}%; background:${m.cor};"></div></div>
        </div>
        <button class="m3-btn-filled m3-btn-sm" ${p.pontosSkill <= 0 || val >= 10 ? "disabled" : ""} onclick="VE.subirSkillRPG('${key}')">
          +1 Skill
        </button>
      </div>
    `;
  }).join("");

  const avatarsQuick = AVATAR_CHOICES.map(a => `
    <button type="button" class="rpg-avatar-opt ${p.avatar === a.src ? "selected" : ""}" onclick="VE.trocarAvatarPerfil('${a.src}')" title="${a.label}">
      <img src="${a.src}" alt="${a.label}" />
    </button>
  `).join("");

  const hist = p.historicoDados || [];
  const histHtml = hist.length === 0
    ? `<div class="m3-body-xs m3-muted">Nenhuma rolagem de dados realizada ainda. Tente invadir um território rival, convencer um comércio ou negociar com uma autoridade!</div>`
    : `<div class="m3-stack-sm">${hist.slice(0, 10).map(h => `
        <div class="m3-list-row">
          <div>
            <strong>${h.acao}</strong>
            <div class="m3-body-xs m3-muted">Dia ${h.dia} • ${SKILL_META[h.skill]?.nome || h.skill} • 🎲 ${h.d1}+${h.d2} (${h.bonus >= 0 ? "+" : ""}${h.bonus}) = <strong>${h.total}</strong> vs CD ${h.cd}</div>
          </div>
          <span class="m3-chip-tonal ${h.resultado === "critico" || h.resultado === "sucesso" ? "tone-bg-green" : "tone-bg-red"}">
            ${h.resultado === "critico" ? "💥 CRÍTICO" : h.resultado === "sucesso" ? "✅ SUCESSO" : h.resultado === "falha_critica" ? "💀 FALHA CRÍT." : "❌ FALHA"}
          </span>
        </div>
      `).join("")}</div>`;

  root.innerHTML = `
    <div class="m3-stack-md">
      <div class="m3-card">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:14px;">
            <img src="${p.avatar}" alt="${p.nome}" class="m3-avatar-lg" style="width:74px; height:74px;" />
            <div>
              <span class="m3-chip-tonal tone-bg-purple">${engine.getBossRank()} • Nível ${s.nivelCampanha}</span>
              <h2 class="m3-title-lg" style="margin-top:4px;">${p.nome} — ${p.nomeBanca}</h2>
              <div class="m3-body-xs m3-muted">Origem: <strong>${cidadeInit}</strong> • Patrimônio: <strong>${fmt(s.caixaVivo + s.saldoLimpo)}</strong></div>
            </div>
          </div>
          <div class="m3-mini-stat" style="min-width:165px; text-align:center;">
            <span>Pontos de Skill RPG</span>
            <strong class="${p.pontosSkill > 0 ? "tone-green" : ""}" style="font-size:1.35rem;">${p.pontosSkill}</strong>
            <small class="m3-body-xs m3-muted">+3 pts a cada nível</small>
          </div>
        </div>
      </div>

      <div class="m3-grid-2">
        <div class="m3-card">
          <div class="m3-card-head">
            <div>
              <h2 class="m3-title-md">⚔️ Árvore de Skills RPG (Dados 2d6)</h2>
              <p class="m3-body-xs m3-muted">Gaste seus pontos para aumentar o bônus nas rolagens de dados e desbloquear vantagens passivas.</p>
            </div>
          </div>
          <div class="m3-stack-sm">${skillsHtml}</div>
        </div>

        <div class="m3-stack-md">
          <div class="m3-card">
            <h2 class="m3-title-md">🎭 Personalizar Chefe &amp; Banca</h2>
            <div class="rpg-input-row" style="margin-bottom:10px;">
              <div class="rpg-field">
                <label for="perfil-edit-nome">Seu Nome</label>
                <input id="perfil-edit-nome" type="text" maxlength="28" value="${p.nome.replace(/"/g, "&quot;")}" />
              </div>
              <div class="rpg-field">
                <label for="perfil-edit-banca">Nome da Banca</label>
                <input id="perfil-edit-banca" type="text" maxlength="28" value="${p.nomeBanca.replace(/"/g, "&quot;")}" />
              </div>
            </div>
            <button class="m3-btn-filled m3-btn-sm" id="perfil-btn-save-names" style="margin-bottom:12px;">Salvar Nome &amp; Banca</button>
            <div class="m3-section-sub" style="margin-bottom:6px;">Trocar Avatar HQ</div>
            <div class="rpg-avatar-picker">${avatarsQuick}</div>
          </div>

          <div class="m3-card">
            <h2 class="m3-title-md">🎲 Últimas Rolagens de Dados (2d6)</h2>
            ${histHtml}
          </div>
        </div>
      </div>
    </div>
  `;

  root.querySelector("#perfil-btn-save-names")?.addEventListener("click", () => {
    const n = (root.querySelector("#perfil-edit-nome") as HTMLInputElement)?.value.trim();
    const b = (root.querySelector("#perfil-edit-banca") as HTMLInputElement)?.value.trim();
    if (n) s.perfil.nome = n;
    if (b) s.perfil.nomeBanca = b;
    audioManager.play("stamp");
    engine.saveGame();
    toast(`Perfil atualizado: ${s.perfil.nome} (${s.perfil.nomeBanca})!`);
    onChanged();
  });
}
