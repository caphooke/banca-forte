import gsap from "gsap";
import { audioManager } from "../audio/audioManager";
import type { DiceRollLogItem, GameState, RpgSkillKey } from "../types/game";

export const SKILL_META: Record<
  RpgSkillKey,
  { nome: string; icone: string; cor: string; desc: string }
> = {
  labia: {
    nome: "Lábia & Negociação",
    icone: "record_voice_over",
    cor: "#234681",
    desc: "Bônus nos dados ao ofertar presentes/suborno a autoridades e negociar acordos."
  },
  intimidacao: {
    nome: "Império & Intimidação",
    icone: "swords",
    cor: "#D92D20",
    desc: "Bônus nos dados ao invadir territórios rivais, cobrir 20x e expulsar concorrentes."
  },
  carisma: {
    nome: "Carisma Comunitário",
    icone: "volunteer_activism",
    cor: "#147A38",
    desc: "Bônus nos dados para convencer padarias/lancherias/mercados e financiar campanhas."
  },
  malandragem: {
    nome: "Malandragem & Rua",
    icone: "visibility_off",
    cor: "#6B3FA0",
    desc: "Bônus nos dados ao levantar dossiês e reduz em até 40% o Calor Policial gerado."
  },
  gestao: {
    nome: "Visão de Banca",
    icone: "monitoring",
    cor: "#A66200",
    desc: "Aumenta o movimento diário dos pontos (+2,5%/nível) e ajuda em crises de imprensa."
  }
};

export interface DiceRollRequest {
  titulo: string;
  subtitulo: string;
  skill: RpgSkillKey;
  cd: number;
  targetName: string;
  targetAvatar: string;
  extraBonus?: number;
  extraBonusLabel?: string;
}

export interface DiceRollResult {
  d1: number;
  d2: number;
  bonus: number;
  total: number;
  cd: number;
  ok: boolean;
  critico: boolean;
  falhaCritica: boolean;
  resultado: DiceRollLogItem["resultado"];
}

export function calcSkillBonus(skillVal: number): number {
  return Math.max(1, Math.floor((Number(skillVal) || 1) * 0.75) + (skillVal >= 2 ? 0 : 0));
}

function buildDieFaceSvg(face: number): string {
  const pips: Record<number, Array<[number, number]>> = {
    1: [[36, 36]],
    2: [[20, 20], [52, 52]],
    3: [[20, 20], [36, 36], [52, 52]],
    4: [[20, 20], [52, 20], [20, 52], [52, 52]],
    5: [[20, 20], [52, 20], [36, 36], [20, 52], [52, 52]],
    6: [[20, 17], [52, 17], [20, 36], [52, 36], [20, 55], [52, 55]]
  };
  const dots = (pips[face] || pips[1])
    .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="6.8" fill="#14171F" />`)
    .join("");
  return `<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg">${dots}</svg>`;
}

class RpgDiceRoller {
  private overlay: HTMLElement | null = null;
  private isRolling = false;

  private ensureOverlay(): HTMLElement {
    if (this.overlay) return this.overlay;
    const el = document.createElement("div");
    el.id = "ve-dice-overlay";
    el.className = "rpg-dice-overlay";
    el.innerHTML = `
      <div class="rpg-dice-card">
        <div class="rpg-dice-head">
          <span class="rpg-dice-tag" id="rpg-dice-skill-tag">TESTE RPG • 2d6</span>
          <span class="m3-chip-tonal" id="rpg-dice-cd-pill">Meta (CD): 9</span>
        </div>
        <h2 class="rpg-dice-title" id="rpg-dice-title">Teste de Ação</h2>
        <div class="m3-body-xs m3-muted" id="rpg-dice-sub">Role 2d6 + bônus da sua skill para validar a jogada.</div>

        <div class="rpg-versus-strip">
          <div class="rpg-versus-side">
            <img id="rpg-boss-img" src="/avatars/avatar_bicheiro.png" alt="Você" />
            <div>
              <strong id="rpg-boss-name">Chefe</strong>
              <div class="m3-body-xs m3-muted" id="rpg-boss-skill-lbl">Skill Nv. 1</div>
            </div>
          </div>
          <span class="rpg-vs-badge">VS</span>
          <div class="rpg-versus-side" style="justify-content:flex-end; text-align:right;">
            <div>
              <strong id="rpg-target-name">Alvo</strong>
              <div class="m3-body-xs m3-muted" id="rpg-target-cd">Dificuldade CD 9</div>
            </div>
            <img id="rpg-target-img" src="/avatars/avatar_alemao.png" alt="Alvo" />
          </div>
        </div>

        <div class="rpg-dice-arena" id="rpg-dice-arena">
          <div class="rpg-die" id="rpg-die-1"></div>
          <div class="rpg-die" id="rpg-die-2"></div>
        </div>

        <div class="rpg-calc-bar">
          <div class="rpg-calc-cell"><span>Dados (2d6)</span><strong id="rpg-val-raw">? + ?</strong></div>
          <div class="rpg-calc-cell"><span>Bônus Skill</span><strong id="rpg-val-bonus" class="tone-primary">+1</strong></div>
          <div class="rpg-calc-cell"><span>Total</span><strong id="rpg-val-total">...</strong></div>
          <div class="rpg-calc-cell"><span>Meta (CD)</span><strong id="rpg-val-cd">9</strong></div>
        </div>

        <div class="rpg-verdict-box" id="rpg-verdict-box">
          <strong id="rpg-verdict-title">RESULTADO</strong>
          <span class="m3-body-xs" id="rpg-verdict-msg"></span>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button class="m3-btn-filled" id="rpg-dice-continue-btn" style="width:auto; padding:10px 24px;" disabled>
            <span>Rolando dados...</span>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(el);
    this.overlay = el;
    return el;
  }

  public roll(state: GameState, req: DiceRollRequest): Promise<DiceRollResult> {
    return new Promise((resolve) => {
      const el = this.ensureOverlay();
      this.isRolling = true;

      const meta = SKILL_META[req.skill];
      const skillLvl = state.perfil?.skills?.[req.skill] || 1;
      const skillBonus = calcSkillBonus(skillLvl);
      const totalBonus = skillBonus + (req.extraBonus || 0);

      (el.querySelector("#rpg-dice-skill-tag") as HTMLElement).innerText = `TESTE RPG • ${meta.nome}`;
      (el.querySelector("#rpg-dice-cd-pill") as HTMLElement).innerText = `Meta (CD): ${req.cd}`;
      (el.querySelector("#rpg-dice-title") as HTMLElement).innerText = req.titulo;
      (el.querySelector("#rpg-dice-sub") as HTMLElement).innerText = req.subtitulo;
      (el.querySelector("#rpg-boss-img") as HTMLImageElement).src = state.perfil?.avatar || "/avatars/avatar_bicheiro.png";
      (el.querySelector("#rpg-boss-name") as HTMLElement).innerText = state.perfil?.nome || "Chefe";
      (el.querySelector("#rpg-boss-skill-lbl") as HTMLElement).innerText =
        `${meta.nome} Nv.${skillLvl} (+${skillBonus}${req.extraBonus ? ` ${req.extraBonus > 0 ? "+" : ""}${req.extraBonus} ${req.extraBonusLabel || ""}` : ""})`;
      (el.querySelector("#rpg-target-name") as HTMLElement).innerText = req.targetName;
      (el.querySelector("#rpg-target-img") as HTMLImageElement).src = req.targetAvatar;
      (el.querySelector("#rpg-target-cd") as HTMLElement).innerText = `Dificuldade CD ${req.cd}`;

      const rawEl = el.querySelector("#rpg-val-raw") as HTMLElement;
      const bonusEl = el.querySelector("#rpg-val-bonus") as HTMLElement;
      const totalEl = el.querySelector("#rpg-val-total") as HTMLElement;
      const cdEl = el.querySelector("#rpg-val-cd") as HTMLElement;
      const verdictBox = el.querySelector("#rpg-verdict-box") as HTMLElement;
      const verdictTitle = el.querySelector("#rpg-verdict-title") as HTMLElement;
      const verdictMsg = el.querySelector("#rpg-verdict-msg") as HTMLElement;
      const btn = el.querySelector("#rpg-dice-continue-btn") as HTMLButtonElement;
      const die1 = el.querySelector("#rpg-die-1") as HTMLElement;
      const die2 = el.querySelector("#rpg-die-2") as HTMLElement;

      rawEl.innerText = "? + ?";
      bonusEl.innerText = `${totalBonus >= 0 ? "+" : ""}${totalBonus}`;
      totalEl.innerText = "...";
      cdEl.innerText = String(req.cd);
      verdictBox.className = "rpg-verdict-box";
      die1.className = "rpg-die";
      die2.className = "rpg-die";
      btn.disabled = true;
      btn.innerHTML = "<span>🎲 Rolando os dados...</span>";

      const d1 = 1 + Math.floor(Math.random() * 6);
      const d2 = 1 + Math.floor(Math.random() * 6);
      const rawSum = d1 + d2;
      const total = rawSum + totalBonus;
      const critico = rawSum === 12;
      const falhaCritica = rawSum === 2;
      const ok = critico || (!falhaCritica && total >= req.cd);
      const resultado: DiceRollLogItem["resultado"] = critico
        ? "critico"
        : falhaCritica
          ? "falha_critica"
          : ok
            ? "sucesso"
            : "falha";

      el.classList.add("open");
      gsap.fromTo(el.querySelector(".rpg-dice-card"), { scale: 0.9, opacity: 0, y: 18 }, { scale: 1, opacity: 1, y: 0, duration: 0.28, ease: "back.out(1.4)" });

      // Animação física dos 2 dados girando e quicando na mesa HQ
      let ticks = 0;
      const totalTicks = 15;
      gsap.fromTo(
        die1,
        { x: -120, y: -35, rotation: -360, scale: 0.72 },
        { x: 0, y: 0, rotation: 360, scale: 1, duration: 1.05, ease: "bounce.out" }
      );
      gsap.fromTo(
        die2,
        { x: 120, y: -42, rotation: 420, scale: 0.72 },
        { x: 0, y: 0, rotation: -360, scale: 1, duration: 1.12, ease: "bounce.out" }
      );

      const iv = window.setInterval(() => {
        ticks++;
        if (ticks < totalTicks) {
          die1.innerHTML = buildDieFaceSvg(1 + Math.floor(Math.random() * 6));
          die2.innerHTML = buildDieFaceSvg(1 + Math.floor(Math.random() * 6));
          audioManager.play("drawTick");
        } else {
          window.clearInterval(iv);
          die1.innerHTML = buildDieFaceSvg(d1);
          die2.innerHTML = buildDieFaceSvg(d2);
          rawEl.innerText = `${d1} + ${d2} (${rawSum})`;
          totalEl.innerText = String(total);

          gsap.fromTo([die1, die2], { scale: 1.18 }, { scale: 1, duration: 0.28, ease: "elastic.out(1, 0.5)" });

          if (critico) {
            die1.classList.add("crit");
            die2.classList.add("crit");
            audioManager.play("levelUp");
            verdictTitle.innerText = "💥 CRÍTICO NA MESA (DUPLO 6)!";
            verdictMsg.innerText = "bah, jogada de mestre! sucesso absoluto com moral extra na RMPA.";
          } else if (falhaCritica) {
            die1.classList.add("fail");
            die2.classList.add("fail");
            audioManager.play("siren");
            verdictTitle.innerText = "💀 FALHA CRÍTICA (DUPLO 1)!";
            verdictMsg.innerText = "barbaridade, deu tudo atravessado nos dados.. a jogada melou feio.";
          } else if (ok) {
            audioManager.play("cash");
            verdictTitle.innerText = `✅ SUCESSO! (${total} contra CD ${req.cd})`;
            verdictMsg.innerText = "fechou bonito nos dados.. a tua skill bancou a jogada na hora certa.";
          } else {
            die1.classList.add("fail");
            die2.classList.add("fail");
            audioManager.play("loss");
            verdictTitle.innerText = `❌ NÃO PASSOU (${total} contra CD ${req.cd})`;
            verdictMsg.innerText = "faltou pouco nos dados.. sobe tua skill de RPG ou tenta de novo depois.";
          }

          verdictBox.classList.add("show", resultado);
          gsap.fromTo(verdictBox, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.25 });

          // Registra no histórico de dados do perfil
          if (state.perfil) {
            if (!Array.isArray(state.perfil.historicoDados)) state.perfil.historicoDados = [];
            state.perfil.historicoDados.unshift({
              id: `roll_${Date.now()}_${Math.floor(Math.random() * 999)}`,
              dia: state.dia,
              acao: req.titulo,
              skill: req.skill,
              d1,
              d2,
              bonus: totalBonus,
              total,
              cd: req.cd,
              resultado
            });
            if (state.perfil.historicoDados.length > 25) state.perfil.historicoDados.pop();
          }

          this.isRolling = false;
          btn.disabled = false;
          btn.innerHTML = `<span>${ok ? "Confirmar Ação ✓" : "Aceitar Resultado"}</span>`;

          const finish = () => {
            btn.removeEventListener("click", finish);
            window.removeEventListener("keydown", onKey);
            el.classList.remove("open");
            resolve({ d1, d2, bonus: totalBonus, total, cd: req.cd, ok, critico, falhaCritica, resultado });
          };
          const onKey = (e: KeyboardEvent) => {
            if (this.isRolling) return;
            if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
              e.preventDefault();
              finish();
            }
          };
          btn.addEventListener("click", finish);
          window.addEventListener("keydown", onKey);
        }
      }, 72);
    });
  }
}

export const rpgDice = new RpgDiceRoller();
