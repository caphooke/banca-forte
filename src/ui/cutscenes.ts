import gsap from "gsap";
import { audioManager } from "../audio/audioManager";
import { engine } from "../core/engine";
import { CUTSCENES } from "../data/cutscenes";
import type { CutsceneAction, CutsceneScript, GameState, PedidoComunidade } from "../types/game";

function fmtMoney(v: number): string {
  return "R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export interface CommunityCutsceneHandlers {
  onRespond: (escolha: "full" | "half" | "recusar") => void;
  onViewMap: () => void;
}

/**
 * Motor Cinematográfico de Cutscenes Estilo HQ / GTA (incluindo Pedidos de Ajuda Comunitária) + Sorteio 3D com GSAP
 */
class CutscenePlayer {
  private overlay: HTMLElement | null = null;
  private activeScript: CutsceneScript | null = null;
  private frameIdx = 0;
  private typingTimer: number | null = null;
  private fullText = "";
  private isTyping = false;
  private onDoneCallback: (() => void) | null = null;
  private activeTimeline: gsap.core.Timeline | null = null;

  private ensureOverlay(): HTMLElement {
    if (this.overlay) return this.overlay;
    const el = document.createElement("div");
    el.id = "ve-cutscene-overlay";
    el.className = "cs-overlay";
    el.innerHTML = `
      <div class="cs-letterbox cs-bar-top"></div>
      <div class="cs-letterbox cs-bar-bottom"></div>
      <div class="cs-siren-strobe"></div>
      <div class="cs-halftone"></div>

      <div class="cs-stage">
        <div class="cs-top-meta">
          <div class="cs-chapter-pill" id="cs-chapter-tag">CAPÍTULO</div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; justify-content:flex-end;">
            <span class="cs-step-indicator" id="cs-step-indicator">1 / 2</span>
            <button class="cs-skip-btn" id="cs-btn-voice" title="Ativar/Desativar Narração em Voz Gaúcha">🗣️ Voz: ON</button>
            <button class="cs-skip-btn" id="cs-btn-skip">Pular Cena ⏭</button>
          </div>
        </div>

        <h2 class="cs-scene-title" id="cs-scene-title">Banca Forte</h2>

        <div class="cs-comic-panel">
          <div class="cs-portrait-frame" id="cs-portrait-frame">
            <img id="cs-avatar-img" src="" alt="Personagem" />
            <div class="cs-location-tag" id="cs-location-tag">📍 RMPA</div>
          </div>

          <div class="cs-dialogue-box">
            <div class="cs-speaker-row">
              <strong class="cs-speaker-name" id="cs-speaker-name">Personagem</strong>
              <span class="cs-speaker-role" id="cs-speaker-role">Cargo</span>
            </div>
            <p class="cs-dialogue-text" id="cs-dialogue-text"></p>
            <div class="cs-tags-row" id="cs-tags-row"></div>
            <div class="cs-actions-row" id="cs-actions-row"></div>
            <div class="cs-controls-row" id="cs-controls-row">
              <span class="cs-hint" id="cs-hint-text">Clique ou pressione Espaço / Enter</span>
              <button class="cs-next-btn" id="cs-btn-next">Próximo ➔</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(el);
    this.overlay = el;

    el.querySelector("#cs-btn-voice")?.addEventListener("click", (e) => {
      e.stopPropagation();
      const muted = audioManager.toggleVoice();
      this.syncVoiceButton();
      if (!muted && this.activeScript) {
        const frame = this.activeScript.frames[this.frameIdx];
        if (frame) {
          audioManager.narrate(frame.text, {
            clipId: `${this.activeScript.id}_${this.frameIdx}`,
            gender: frame.voiceGender,
            pitch: frame.voicePitch,
            rate: frame.voiceRate
          });
        }
      }
    });

    el.querySelector("#cs-btn-skip")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.close();
    });

    el.querySelector("#cs-btn-next")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.advance();
    });

    el.addEventListener("click", () => {
      if (this.hasActiveActionsOnCurrentFrame() && !this.isTyping) return;
      this.advance();
    });

    window.addEventListener("keydown", (e) => {
      if (!this.activeScript) return;
      if (e.key === "Escape") {
        e.preventDefault();
        this.close();
      } else if (e.key === "Enter" || e.key === " ") {
        if (this.hasActiveActionsOnCurrentFrame() && !this.isTyping) return;
        e.preventDefault();
        this.advance();
      }
    });

    return el;
  }

  private hasActiveActionsOnCurrentFrame(): boolean {
    if (!this.activeScript?.actions || this.activeScript.actions.length === 0) return false;
    return this.frameIdx === this.activeScript.frames.length - 1;
  }

  private syncVoiceButton(): void {
    const btn = this.overlay?.querySelector("#cs-btn-voice") as HTMLButtonElement | null;
    if (!btn) return;
    const voiceMuted = audioManager.isVoiceMuted() || audioManager.isMuted();
    btn.innerText = voiceMuted ? "🔇 Voz: OFF" : "🗣️ Voz: ON";
  }

  public playById(
    scriptId: string,
    state?: GameState,
    opts?: { force?: boolean; onComplete?: () => void }
  ): boolean {
    const script = CUTSCENES[scriptId];
    if (!script) return false;
    if (state && !opts?.force) {
      if (!Array.isArray(state.cutscenesVistas)) state.cutscenesVistas = [];
      if (state.cutscenesVistas.includes(scriptId)) return false;
      state.cutscenesVistas.push(scriptId);
    }
    this.playScript(script, opts?.onComplete);
    return true;
  }

  /**
   * Reproduz um Pedido de Ajuda Comunitária como Cutscene Animada + Narrada em Voz Gaúcha
   * com botões de decisão integrados e opção de ir direto ao pin no Mapa da RMPA!
   */
  public playCommunityRequest(
    pedido: PedidoComunidade,
    state: GameState,
    handlers: CommunityCutsceneHandlers
  ): void {
    const isFemale = /^(Josy|Prof|ACS|Enf|Tia|Dona|Coordenadora|Educadora|Márcia|Vera|Denise|Helena|Luciana|Camila|Simone|Cláudia|Patrícia|Eliane|Neusa|Marlene|Rosângela|Tereza|Fernanda|Aline|Renata)/i.test(
      pedido.lider.trim()
    );
    const isUrgent = pedido.categoria === "ocupacao";
    const mood =
      pedido.categoria === "ocupacao"
        ? "rival"
        : pedido.categoria === "samba"
          ? "purple"
          : pedido.categoria === "ong"
            ? "gold"
            : "social";
    const custoParcial = Math.round(pedido.custo * 0.5);
    const podeFull = state.caixaVivo >= pedido.custo || state.saldoLimpo >= pedido.custo;
    const podeParcial = state.caixaVivo >= custoParcial || state.saldoLimpo >= custoParcial;
    const foraDoTerritorio = !state.territorios.some(t => t.owned && t.municipioId === pedido.municipioId);

    const actions: CutsceneAction[] = [
      {
        label: `Bancar 100% (${fmtMoney(pedido.custo)})`,
        sub: foraDoTerritorio
          ? `+${pedido.recompensa.comunidade} Comun. • ⚠️ Fora do território: Rival alerta & -10 Conselho`
          : `+${pedido.recompensa.comunidade} Comun. • +${pedido.recompensa.credibilidade} Cred. • ${pedido.recompensa.calor}% Calor`,
        tone: "success",
        disabled: !podeFull,
        onClick: () => {
          this.close();
          handlers.onRespond("full");
        }
      },
      {
        label: `Contribuir 50% (${fmtMoney(custoParcial)})`,
        sub: foraDoTerritorio
          ? `+${Math.round(pedido.recompensa.comunidade * 0.55)} Comun. • ⚠️ Fora do território: Rival alerta & -5 Conselho`
          : `+${Math.round(pedido.recompensa.comunidade * 0.55)} Comun. • +${Math.round(pedido.recompensa.credibilidade * 0.5)} Cred.`,
        tone: "primary",
        disabled: !podeParcial,
        onClick: () => {
          this.close();
          handlers.onRespond("half");
        }
      },
      {
        label: "📍 Ver Local no Mapa da RMPA",
        sub: `Bairro ${pedido.bairro}, ${pedido.municipio}`,
        tone: "ghost",
        onClick: () => {
          this.close();
          handlers.onViewMap();
        }
      },
      {
        label: "Recusar Pedido Agora",
        sub: "-8 Apoio Comunitário • -4 Credibilidade",
        tone: "danger",
        onClick: () => {
          this.close();
          handlers.onRespond("recusar");
        }
      }
    ];

    const script: CutsceneScript = {
      id: `community_${pedido.id}`,
      chapterTag: foraDoTerritorio
        ? `⚠️ FORA DO TERRITÓRIO (${pedido.municipio.toUpperCase()}) • ${pedido.badge}`
        : `PEDIDO DE AJUDA • ${pedido.badge}`,
      title: pedido.titulo,
      frames: [
        {
          speaker: pedido.lider,
          role: pedido.entidade,
          avatar: pedido.avatar,
          location: `${pedido.local} (${pedido.bairro})`,
          text: pedido.falaNarrada || pedido.descricao,
          mood,
          sfx: isUrgent ? "radio" : "alert",
          cameraMotion: isUrgent ? "dramatic" : "zoomIn",
          voiceGender: isFemale ? "f" : "m",
          voicePitch: isFemale ? 1.07 : 0.91,
          voiceRate: 1.02,
          tags: pedido.tags || ["#Comunidade", "#RMPA", "#PortoAlegre"]
        }
      ],
      actions
    };

    this.playScript(script);
  }

  public playScript(script: CutsceneScript, onComplete?: () => void): void {
    const el = this.ensureOverlay();
    this.activeScript = script;
    this.frameIdx = 0;
    this.onDoneCallback = onComplete || null;

    el.classList.add("open");
    const chapterEl = el.querySelector("#cs-chapter-tag") as HTMLElement;
    const titleEl = el.querySelector("#cs-scene-title") as HTMLElement;
    chapterEl.innerText = script.chapterTag;
    titleEl.innerText = script.title;
    this.syncVoiceButton();
    audioManager.startCutsceneAmbience(script.frames[0]?.mood);

    gsap.killTweensOf(el.querySelectorAll(".cs-bar-top, .cs-bar-bottom, .cs-stage"));
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power2.out" });
    gsap.fromTo(el.querySelector(".cs-bar-top"), { yPercent: -100 }, { yPercent: 0, duration: 0.42, ease: "power3.out" });
    gsap.fromTo(el.querySelector(".cs-bar-bottom"), { yPercent: 100 }, { yPercent: 0, duration: 0.42, ease: "power3.out" });
    gsap.fromTo(el.querySelector(".cs-stage"), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, delay: 0.1, ease: "power3.out" });

    this.renderFrame();
  }

  private renderFrame(): void {
    if (!this.activeScript || !this.overlay) return;
    const frame = this.activeScript.frames[this.frameIdx];
    if (!frame) {
      this.close();
      return;
    }

    this.overlay.setAttribute("data-mood", frame.mood);
    const stepEl = this.overlay.querySelector("#cs-step-indicator") as HTMLElement;
    const imgEl = this.overlay.querySelector("#cs-avatar-img") as HTMLImageElement;
    const locEl = this.overlay.querySelector("#cs-location-tag") as HTMLElement;
    const spkEl = this.overlay.querySelector("#cs-speaker-name") as HTMLElement;
    const roleEl = this.overlay.querySelector("#cs-speaker-role") as HTMLElement;
    const txtEl = this.overlay.querySelector("#cs-dialogue-text") as HTMLElement;
    const tagsEl = this.overlay.querySelector("#cs-tags-row") as HTMLElement;
    const actionsEl = this.overlay.querySelector("#cs-actions-row") as HTMLElement;
    const controlsEl = this.overlay.querySelector("#cs-controls-row") as HTMLElement;
    const nextBtn = this.overlay.querySelector("#cs-btn-next") as HTMLButtonElement;
    const portraitBox = this.overlay.querySelector("#cs-portrait-frame") as HTMLElement;

    stepEl.innerText = `${this.frameIdx + 1} / ${this.activeScript.frames.length}`;
    const isBossSpeaker = frame.speaker === "Chefe da Banca";
    const resolvedAvatar = isBossSpeaker && engine.state.perfil?.avatar ? engine.state.perfil.avatar : frame.avatar;
    const resolvedSpeaker = isBossSpeaker && engine.state.perfil?.nome ? engine.state.perfil.nome : frame.speaker;
    const bancaNome = engine.state.perfil?.nomeBanca || "Banca Forte";
    const resolvedText = frame.text.replace(/Banca Forte/g, bancaNome);

    imgEl.src = resolvedAvatar;
    locEl.innerText = `📍 ${frame.location}`;
    spkEl.innerText = resolvedSpeaker;
    roleEl.innerText = frame.role.replace(/Banca Forte/g, bancaNome);
    nextBtn.innerText = this.frameIdx === this.activeScript.frames.length - 1 ? "Continuar Jogo ✓" : "Próximo ➔";

    // Hashtags dimensionadas (Regra 8: 3–5 tags)
    const tags = (frame.tags || []).slice(0, 5);
    tagsEl.innerHTML = tags.map((t) => `<span class="cs-hashtag">${t}</span>`).join("");

    // Botões interativos (para Pedidos de Ajuda Comunitária)
    actionsEl.innerHTML = "";
    const showActions = this.hasActiveActionsOnCurrentFrame();
    if (showActions && this.activeScript.actions) {
      controlsEl.style.display = "none";
      this.activeScript.actions.forEach((act) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `cs-action-btn tone-${act.tone || "ghost"}`;
        b.disabled = Boolean(act.disabled);
        b.innerHTML = `<strong>${act.label}</strong>${act.sub ? `<small>${act.sub}</small>` : ""}`;
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          act.onClick();
        });
        actionsEl.appendChild(b);
      });
      gsap.fromTo(
        actionsEl.children,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.32, stagger: 0.06, delay: 0.28, ease: "power2.out" }
      );
    } else {
      controlsEl.style.display = "flex";
    }

    if (frame.sfx) audioManager.play(frame.sfx);
    if (frame.mood === "police" || frame.mood === "danger") {
      audioManager.setTensionMode(true);
    }
    this.syncVoiceButton();
    audioManager.narrate(resolvedText, {
      clipId: `${this.activeScript.id}_${this.frameIdx}`,
      gender: frame.voiceGender,
      pitch: frame.voicePitch,
      rate: frame.voiceRate
    });

    if (this.activeTimeline) this.activeTimeline.kill();
    const tl = gsap.timeline();
    this.activeTimeline = tl;

    gsap.set(imgEl, { scale: 1.0, x: 0, y: 0, rotation: 0 });
    tl.fromTo(portraitBox, { scale: 0.9, opacity: 0, x: -24 }, { scale: 1, opacity: 1, x: 0, duration: 0.42, ease: "back.out(1.4)" });

    if (frame.cameraMotion === "zoomIn") {
      tl.to(imgEl, { scale: 1.1, duration: 4.5, ease: "none" }, 0.2);
    } else if (frame.cameraMotion === "panRight") {
      tl.fromTo(imgEl, { scale: 1.12, x: -10 }, { scale: 1.12, x: 10, duration: 4.5, ease: "sine.inOut" }, 0.2);
    } else if (frame.cameraMotion === "shake") {
      tl.to(portraitBox, { x: -6, duration: 0.06, repeat: 5, yoyo: true, ease: "power1.inOut" }, 0.15);
    } else if (frame.cameraMotion === "dramatic") {
      tl.fromTo(imgEl, { scale: 1.18, filter: "contrast(1.15)" }, { scale: 1.04, filter: "contrast(1)", duration: 2.2, ease: "power2.out" }, 0.1);
    }

    // Efeito typewriter suave
    this.stopTyping();
    this.fullText = resolvedText;
    this.isTyping = true;
    txtEl.textContent = "";
    let charPos = 0;

    this.typingTimer = window.setInterval(() => {
      charPos += 2;
      if (charPos >= this.fullText.length) {
        txtEl.textContent = this.fullText;
        this.stopTyping();
      } else {
        txtEl.textContent = this.fullText.slice(0, charPos);
        if (charPos % 6 === 0) audioManager.play("typeBlip");
      }
    }, 22);
  }

  private stopTyping(): void {
    if (this.typingTimer !== null) {
      window.clearInterval(this.typingTimer);
      this.typingTimer = null;
    }
    this.isTyping = false;
  }

  public advance(): void {
    if (!this.activeScript || !this.overlay) return;
    if (this.isTyping) {
      this.stopTyping();
      const txtEl = this.overlay.querySelector("#cs-dialogue-text") as HTMLElement;
      txtEl.textContent = this.fullText;
      return;
    }
    audioManager.stopNarration();
    audioManager.play("click");
    this.frameIdx++;
    if (this.frameIdx >= this.activeScript.frames.length) {
      this.close();
    } else {
      this.renderFrame();
    }
  }

  public close(): void {
    this.stopTyping();
    audioManager.stopNarration();
    audioManager.stopCutsceneAmbience();
    if (this.activeTimeline) {
      this.activeTimeline.kill();
      this.activeTimeline = null;
    }
    const cb = this.onDoneCallback;
    this.onDoneCallback = null;
    this.activeScript = null;

    if (this.overlay) {
      gsap.to(this.overlay, {
        opacity: 0,
        duration: 0.22,
        ease: "power2.in",
        onComplete: () => {
          this.overlay?.classList.remove("open");
          if (cb) cb();
        }
      });
    } else if (cb) {
      cb();
    }
  }
}

export const cutscenePlayer = new CutscenePlayer();

/**
 * Anima os 5 cartões sorteados na Extração Unitária com GSAP + roleta de milhares + som sincronizado!
 */
export function animateDrawReveal(container: HTMLElement): void {
  const slots = Array.from(container.querySelectorAll(".draw-prize-slot")) as HTMLElement[];
  if (slots.length === 0) return;

  const reversed = [...slots].reverse();
  gsap.set(slots, { opacity: 0, y: 24, scale: 0.85, rotateY: -25 });

  reversed.forEach((slot, idx) => {
    const milharEl = slot.querySelector(".prize-milhar-pill") as HTMLElement | null;
    const finalMilhar = milharEl?.dataset.milhar || milharEl?.innerText || "0000";
    const isHead = idx === reversed.length - 1;
    const delay = idx * 0.24 + (isHead ? 0.18 : 0);

    gsap.to(slot, {
      opacity: 1,
      y: 0,
      scale: isHead ? 1.04 : 1,
      rotateY: 0,
      duration: isHead ? 0.55 : 0.36,
      delay,
      ease: isHead ? "elastic.out(1, 0.55)" : "back.out(1.4)",
      onStart: () => {
        if (milharEl) {
          let ticks = 0;
          const totalTicks = isHead ? 10 : 6;
          const iv = window.setInterval(() => {
            ticks++;
            if (ticks >= totalTicks) {
              window.clearInterval(iv);
              milharEl.innerText = finalMilhar;
              audioManager.play(isHead ? "drawReveal" : "stamp");
              if (isHead) {
                gsap.to(slot, { scale: 1, duration: 0.25, delay: 0.15 });
              }
            } else {
              milharEl.innerText = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
              audioManager.play("drawTick");
            }
          }, 36);
        }
      }
    });
  });

  const receipt = container.querySelector(".m3-receipt-card");
  if (receipt) {
    gsap.fromTo(receipt, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.38, delay: 0.55, ease: "power2.out" });
  }
}
