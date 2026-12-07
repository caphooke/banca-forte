import { Howl, Howler } from "howler";
import { PRE_RENDERED_VOICE_CLIPS } from "./voiceCatalog";

export type SfxName =
  | "click"
  | "stamp"
  | "cash"
  | "loss"
  | "alert"
  | "siren"
  | "levelUp"
  | "radio"
  | "tension"
  | "drawTick"
  | "drawReveal"
  | "typeBlip";

export interface NarrateOptions {
  clipId?: string;
  gender?: "m" | "f";
  pitch?: number;
  rate?: number;
  onEnd?: () => void;
}

const SFX_FILES: Record<SfxName, string> = {
  click: "/assets/audio/sfx/click.wav",
  stamp: "/assets/audio/sfx/stamp.wav",
  cash: "/assets/audio/sfx/cash.wav",
  loss: "/assets/audio/sfx/loss.wav",
  alert: "/assets/audio/sfx/alert.wav",
  siren: "/assets/audio/sfx/siren.wav",
  levelUp: "/assets/audio/sfx/levelUp.wav",
  radio: "/assets/audio/sfx/radio.wav",
  tension: "/assets/audio/sfx/tension.wav",
  drawTick: "/assets/audio/sfx/drawTick.wav",
  drawReveal: "/assets/audio/sfx/drawReveal.wav",
  typeBlip: "/assets/audio/sfx/typeBlip.wav"
};

const SFX_BASE_VOL: Record<SfxName, number> = {
  click: 0.42,
  stamp: 0.68,
  cash: 0.62,
  loss: 0.56,
  alert: 0.55,
  siren: 0.48,
  levelUp: 0.64,
  radio: 0.54,
  tension: 0.52,
  drawTick: 0.36,
  drawReveal: 0.62,
  typeBlip: 0.16
};

const AMBIENCE_BED_URL = "/assets/audio/ambience/cutscene_bed.wav";
const AMBIENCE_IDLE_GAIN = 0.068; // ~ -23.5 dB discreto (elimina silêncio seco)
const AMBIENCE_DUCK_GAIN = 0.044; // ~ -27 dB sob a voz humana
const AMBIENCE_FADE_SEC = 0.12;   // 120ms fade-in / fade-out sem estalos

/**
 * Motor de Áudio Humano & Sound Design Orgânico — Banca Forte (RMPA):
 * 1. Vozes neurais pt-BR pré-renderizadas (.mp3) em /assets/audio/cutscenes/ com zero 404.
 * 2. Fallback inteligente por frase/pausa (240ms–380ms) priorizando vozes neurais/Google pt-BR.
 * 3. Ambiência sutil de rua/boteco (~-24 dB) com fade-in/fade-out de 120ms sob cutscenes.
 * 4. Ducking suave automático da ambiência e da trilha enquanto uma fala está ativa.
 * 5. 12 SFX físicos orgânicos em .wav com micro-variação natural (nada de bipes 8-bit).
 * 6. Controle rígido de reprodução: zero sobreposição ao pular cena, trocar fala ou fechar modal.
 */
class AudioManager {
  private ctx: AudioContext | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private ambienceBus: GainNode | null = null;

  private muted = false;
  private musicMuted = false;
  private voiceMuted = false;
  private unlocked = false;

  private musicTimer: number | null = null;
  private musicStep = 0;
  private highTension = false;
  private isSpeaking = false;

  // SFX buffers (Web Audio) + custom Howls
  private sfxBuffers: Partial<Record<SfxName, AudioBuffer>> = {};
  private sfxLoading: Set<SfxName> = new Set();
  private customHowls: Partial<Record<SfxName, Howl>> = {};

  // Cutscene ambience bed state
  private ambienceBuffer: AudioBuffer | null = null;
  private ambienceSource: AudioBufferSourceNode | null = null;
  private ambienceActive = false;
  private ambienceLoading = false;
  private ambienceStopTimer: number | null = null;

  // Voice playback & cancellation state
  private activeVoiceEl: HTMLAudioElement | null = null;
  private voiceFadeRaf: number | null = null;
  private narrationToken = 0;
  private fallbackChunkTimer: number | null = null;
  private cachedVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    try {
      this.muted = localStorage.getItem("ve_sfx_muted") === "1";
      this.musicMuted = localStorage.getItem("ve_music_muted") === "1";
      this.voiceMuted = localStorage.getItem("ve_voice_muted") === "1";
    } catch {
      // ignore storage errors
    }
    Howler.mute(this.muted);
    this.initVoices();
    this.bindAutoplayUnlock();
  }

  private bindAutoplayUnlock(): void {
    if (typeof window === "undefined") return;
    const onGesture = () => {
      this.unlockAudio();
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
    };
    window.addEventListener("pointerdown", onGesture, { passive: true });
    window.addEventListener("keydown", onGesture, { passive: true });
  }

  public unlockAudio(): void {
    this.unlocked = true;
    const c = this.getCtx(true);
    if (c && c.state === "suspended") {
      c.resume().catch(() => {});
    }
    // Pré-carrega silenciosamente SFX físicos e cama de ambiência após interação do usuário
    this.preloadOrganicAssets();
  }

  private initVoices(): void {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const load = () => {
      try {
        this.cachedVoices = window.speechSynthesis.getVoices() || [];
      } catch {
        this.cachedVoices = [];
      }
    };
    load();
    try {
      window.speechSynthesis.addEventListener("voiceschanged", load);
    } catch {
      window.speechSynthesis.onvoiceschanged = load;
    }
  }

  public registerCustomTrack(name: SfxName, src: string[], volume = 0.6): void {
    this.customHowls[name] = new Howl({ src, volume, preload: true });
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isMusicMuted(): boolean {
    return this.musicMuted;
  }

  public isVoiceMuted(): boolean {
    return this.voiceMuted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    try {
      localStorage.setItem("ve_sfx_muted", this.muted ? "1" : "0");
    } catch {}
    if (this.muted) {
      this.stopAmbientLoop();
      this.stopNarration();
      this.stopCutsceneAmbience();
    } else if (!this.musicMuted) {
      this.unlockAudio();
      this.startAmbientLoop();
    }
    return this.muted;
  }

  public toggleMusic(): boolean {
    this.musicMuted = !this.musicMuted;
    try {
      localStorage.setItem("ve_music_muted", this.musicMuted ? "1" : "0");
    } catch {}
    if (this.musicMuted) {
      this.stopAmbientLoop();
    } else if (!this.muted) {
      this.unlockAudio();
      this.startAmbientLoop();
    }
    return this.musicMuted;
  }

  public toggleVoice(): boolean {
    this.voiceMuted = !this.voiceMuted;
    try {
      localStorage.setItem("ve_voice_muted", this.voiceMuted ? "1" : "0");
    } catch {}
    if (this.voiceMuted) {
      this.stopNarration();
    }
    return this.voiceMuted;
  }

  public setTensionMode(active: boolean): void {
    this.highTension = active;
  }

  private getCtx(allowCreate = false): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === "undefined") return null;
    if (!this.ctx && !allowCreate && !this.unlocked) return null;

    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;

    if (!this.ctx) {
      this.ctx = new AC();
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 1.0;
      this.musicBus.connect(this.ctx.destination);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 1.0;
      this.sfxBus.connect(this.ctx.destination);

      this.ambienceBus = this.ctx.createGain();
      this.ambienceBus.gain.value = 0.0001;
      this.ambienceBus.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended" && (this.unlocked || allowCreate)) {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private preloadOrganicAssets(): void {
    const c = this.getCtx(false);
    if (!c) return;
    (Object.keys(SFX_FILES) as SfxName[]).forEach((name) => {
      this.loadSfxBuffer(name);
    });
    this.loadAmbienceBuffer();
  }

  private loadSfxBuffer(name: SfxName): void {
    if (this.sfxBuffers[name] || this.sfxLoading.has(name)) return;
    const c = this.getCtx(false);
    if (!c) return;
    this.sfxLoading.add(name);
    fetch(SFX_FILES[name])
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("sfx-fetch"))))
      .then((buf) => c.decodeAudioData(buf))
      .then((decoded) => {
        this.sfxBuffers[name] = decoded;
      })
      .catch(() => {
        // Offline / fallback silencioso para síntese orgânica local
      })
      .finally(() => {
        this.sfxLoading.delete(name);
      });
  }

  private loadAmbienceBuffer(): Promise<AudioBuffer | null> {
    if (this.ambienceBuffer) return Promise.resolve(this.ambienceBuffer);
    const c = this.getCtx(false);
    if (!c) return Promise.resolve(null);
    if (this.ambienceLoading) return Promise.resolve(null);
    this.ambienceLoading = true;
    return fetch(AMBIENCE_BED_URL)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("amb-fetch"))))
      .then((buf) => c.decodeAudioData(buf))
      .then((decoded) => {
        this.ambienceBuffer = decoded;
        return decoded;
      })
      .catch(() => null)
      .finally(() => {
        this.ambienceLoading = false;
      });
  }

  /**
   * Aplica ducking suave na trilha de fundo e na cama de ambiência enquanto há voz ativa.
   */
  private setSpeaking(speaking: boolean): void {
    this.isSpeaking = speaking;
    const c = this.getCtx(false);
    if (!c) return;
    const now = c.currentTime;
    const tau = speaking ? 0.08 : 0.22;

    if (this.musicBus) {
      this.musicBus.gain.cancelScheduledValues(now);
      this.musicBus.gain.setTargetAtTime(speaking ? 0.24 : 1.0, now, tau);
    }
    if (this.ambienceBus && this.ambienceActive) {
      this.ambienceBus.gain.cancelScheduledValues(now);
      this.ambienceBus.gain.setTargetAtTime(
        speaking ? AMBIENCE_DUCK_GAIN : AMBIENCE_IDLE_GAIN,
        now,
        tau
      );
    }
  }

  /**
   * Inicia fundo sutil de ambiência (~-24 dB) com fade-in suave de 120ms sob cutscenes.
   * Elimina o "silêncio seco" atrás das falas humanas sem poluir o diálogo.
   */
  public startCutsceneAmbience(_mood?: string): void {
    if (this.muted) return;
    const c = this.getCtx(this.unlocked);
    if (!c || !this.ambienceBus) return;

    if (this.ambienceStopTimer !== null) {
      window.clearTimeout(this.ambienceStopTimer);
      this.ambienceStopTimer = null;
    }

    if (this.ambienceActive && this.ambienceSource) {
      const now = c.currentTime;
      const target = this.isSpeaking ? AMBIENCE_DUCK_GAIN : AMBIENCE_IDLE_GAIN;
      this.ambienceBus.gain.cancelScheduledValues(now);
      this.ambienceBus.gain.setValueAtTime(Math.max(0.0001, this.ambienceBus.gain.value), now);
      this.ambienceBus.gain.linearRampToValueAtTime(target, now + AMBIENCE_FADE_SEC);
      return;
    }

    this.ambienceActive = true;

    const startNodeWithBuffer = (buf: AudioBuffer) => {
      if (!this.ambienceActive || this.muted || !this.ctx || !this.ambienceBus) return;
      try {
        this.ambienceSource?.stop();
      } catch {}
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(this.ambienceBus);
      const now = this.ctx.currentTime;
      const target = this.isSpeaking ? AMBIENCE_DUCK_GAIN : AMBIENCE_IDLE_GAIN;
      this.ambienceBus.gain.cancelScheduledValues(now);
      this.ambienceBus.gain.setValueAtTime(0.0001, now);
      this.ambienceBus.gain.linearRampToValueAtTime(target, now + AMBIENCE_FADE_SEC);
      src.start(now);
      this.ambienceSource = src;
    };

    if (this.ambienceBuffer) {
      startNodeWithBuffer(this.ambienceBuffer);
      return;
    }

    // Carrega o arquivo orgânico; se offline, cria ruído rosa filtrado localmente sem estalos
    this.loadAmbienceBuffer().then((decoded) => {
      if (!this.ambienceActive) return;
      if (decoded) {
        startNodeWithBuffer(decoded);
      } else {
        const pinkBuf = this.buildLocalPinkNoiseBuffer(c, 4.0);
        startNodeWithBuffer(pinkBuf);
      }
    });
  }

  /**
   * Encerra a ambiência da cutscene com fade-out suave de 120ms (zero clique).
   */
  public stopCutsceneAmbience(): void {
    this.ambienceActive = false;
    if (this.ambienceStopTimer !== null) {
      window.clearTimeout(this.ambienceStopTimer);
      this.ambienceStopTimer = null;
    }
    const c = this.ctx;
    const src = this.ambienceSource;
    if (!c || !this.ambienceBus || !src) {
      this.ambienceSource = null;
      return;
    }
    const now = c.currentTime;
    this.ambienceBus.gain.cancelScheduledValues(now);
    this.ambienceBus.gain.setValueAtTime(Math.max(0.0001, this.ambienceBus.gain.value), now);
    this.ambienceBus.gain.linearRampToValueAtTime(0.0001, now + AMBIENCE_FADE_SEC);

    this.ambienceStopTimer = window.setTimeout(() => {
      try {
        src.stop();
      } catch {}
      if (this.ambienceSource === src) this.ambienceSource = null;
      this.ambienceStopTimer = null;
    }, Math.ceil(AMBIENCE_FADE_SEC * 1000) + 30);
  }

  private buildLocalPinkNoiseBuffer(c: AudioContext, seconds: number): AudioBuffer {
    const sr = c.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = c.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.09;
      b6 = w * 0.115926;
      lp += 0.09 * (pink - lp);
      data[i] = lp;
    }
    return buf;
  }

  private playToneOnBus(
    bus: GainNode,
    freq: number,
    dur: number,
    type: OscillatorType = "sine",
    vol = 0.06,
    delay = 0,
    freqEnd?: number
  ): void {
    const c = this.ctx;
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (typeof freqEnd === "number") {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), t0 + dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private playFilteredNoiseOnBus(
    bus: GainNode,
    dur: number,
    vol = 0.035,
    delay = 0,
    filterType: BiquadFilterType = "bandpass",
    filterFreq = 1200,
    q = 1.2
  ): void {
    const c = this.ctx;
    if (!c) return;
    const sampleRate = c.sampleRate;
    const len = Math.max(1, Math.floor(sampleRate * dur));
    const buffer = c.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;
    filter.Q.value = q;
    const gain = c.createGain();
    const t0 = c.currentTime + delay;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    src.start(t0);
  }

  /**
   * Reproduz SFX físicos orgânicos (.wav pré-renderizados) com micro-variação de pitch
   * para evitar sensação repetitiva/mecânica; usa síntese acústica discreta só como backup.
   */
  public play(name: SfxName): void {
    if (this.muted) return;

    const custom = this.customHowls[name];
    if (custom) {
      custom.play();
      return;
    }

    const c = this.getCtx(true);
    if (!c || !this.sfxBus) return;

    const buf = this.sfxBuffers[name];
    if (buf) {
      const src = c.createBufferSource();
      src.buffer = buf;
      // Micro-variação orgânica em sons repetidos (toque, carimbo, roleta, lápis)
      if (name === "click" || name === "stamp" || name === "drawTick" || name === "typeBlip") {
        src.playbackRate.value = 0.96 + Math.random() * 0.08;
      }
      const g = c.createGain();
      g.gain.value = SFX_BASE_VOL[name] ?? 0.55;
      src.connect(g);
      g.connect(this.sfxBus);
      src.start(c.currentTime);
      return;
    }

    // Dispara carregamento para as próximas reproduções e toca backup acústico discreto (zero 8-bit!)
    this.loadSfxBuffer(name);
    this.playOrganicFallbackSfx(name);
  }

  private playOrganicFallbackSfx(name: SfxName): void {
    if (!this.sfxBus) return;
    switch (name) {
      case "click":
        this.playToneOnBus(this.sfxBus, 290, 0.038, "sine", 0.04, 0, 150);
        this.playFilteredNoiseOnBus(this.sfxBus, 0.028, 0.02, 0, "bandpass", 1500, 1.4);
        break;
      case "stamp":
        this.playToneOnBus(this.sfxBus, 125, 0.11, "sine", 0.095, 0, 56);
        this.playFilteredNoiseOnBus(this.sfxBus, 0.06, 0.045, 0, "bandpass", 950, 1.1);
        break;
      case "cash":
        this.playFilteredNoiseOnBus(this.sfxBus, 0.09, 0.03, 0, "bandpass", 2800, 1.6);
        this.playToneOnBus(this.sfxBus, 1560, 0.12, "sine", 0.045, 0.05);
        this.playToneOnBus(this.sfxBus, 2090, 0.16, "sine", 0.04, 0.13);
        break;
      case "loss":
        this.playToneOnBus(this.sfxBus, 175, 0.16, "triangle", 0.05, 0, 130);
        this.playToneOnBus(this.sfxBus, 125, 0.22, "sine", 0.055, 0.12, 92);
        break;
      case "alert":
        this.playToneOnBus(this.sfxBus, 580, 0.14, "sine", 0.05, 0);
        this.playToneOnBus(this.sfxBus, 465, 0.18, "sine", 0.048, 0.13);
        break;
      case "siren":
        this.playToneOnBus(this.sfxBus, 520, 0.34, "sine", 0.042, 0, 810);
        this.playToneOnBus(this.sfxBus, 810, 0.34, "sine", 0.042, 0.34, 520);
        break;
      case "levelUp":
        this.playToneOnBus(this.sfxBus, 293.66, 0.14, "triangle", 0.055, 0);
        this.playToneOnBus(this.sfxBus, 369.99, 0.14, "triangle", 0.055, 0.09);
        this.playToneOnBus(this.sfxBus, 440, 0.16, "triangle", 0.06, 0.18);
        this.playToneOnBus(this.sfxBus, 587.33, 0.3, "sine", 0.065, 0.27);
        break;
      case "radio":
        this.playFilteredNoiseOnBus(this.sfxBus, 0.15, 0.032, 0, "bandpass", 1500, 1.8);
        this.playToneOnBus(this.sfxBus, 380, 0.04, "sine", 0.025, 0.01);
        break;
      case "tension":
        this.playToneOnBus(this.sfxBus, 78, 0.55, "sine", 0.065, 0, 68);
        this.playFilteredNoiseOnBus(this.sfxBus, 0.45, 0.022, 0, "lowpass", 240, 0.9);
        break;
      case "drawTick":
        this.playToneOnBus(this.sfxBus, 680 + Math.random() * 120, 0.028, "sine", 0.032);
        break;
      case "drawReveal":
        this.playToneOnBus(this.sfxBus, 130, 0.09, "sine", 0.05, 0, 65);
        this.playToneOnBus(this.sfxBus, 659.25, 0.16, "sine", 0.05, 0.03);
        this.playToneOnBus(this.sfxBus, 987.77, 0.24, "sine", 0.055, 0.09);
        break;
      case "typeBlip":
        this.playFilteredNoiseOnBus(this.sfxBus, 0.016, 0.008, 0, "bandpass", 1300, 1.4);
        break;
    }
  }

  /**
   * Trilha Sonora de Funk Brasileiro (130 BPM) em timbre mais quente/orgânico,
   * roteada no musicBus com ducking suave automático sempre que uma voz fala.
   */
  public startAmbientLoop(): void {
    if (this.muted || this.musicMuted || this.musicTimer !== null) return;
    const c = this.getCtx(this.unlocked);
    if (!c || !this.musicBus) return;

    const kickCalm = new Set([0, 3, 6, 8, 11, 14]);
    const kickMandelao = new Set([0, 3, 6, 10, 12, 14]);
    const tamborzaoSlap = new Set([3, 6, 11, 14]);
    const clapSteps = new Set([4, 12]);

    const funkMelody: Record<number, number> = {
      0: 293.66,
      3: 349.23,
      6: 392.0,
      8: 440.0,
      11: 392.0,
      14: 349.23,
      16: 293.66,
      19: 349.23,
      22: 440.0,
      24: 523.25,
      27: 440.0,
      30: 392.0
    };

    const mandelaoBass: Record<number, number> = {
      0: 82.41,
      3: 87.31,
      6: 82.41,
      10: 73.42,
      12: 82.41,
      16: 82.41,
      19: 98.0,
      22: 87.31,
      26: 82.41,
      30: 73.42
    };

    this.musicTimer = window.setInterval(() => {
      if (this.muted || this.musicMuted || !this.musicBus) return;
      const step16 = this.musicStep % 16;
      const step32 = this.musicStep % 32;

      // 1. Bumbo 808 grave arredondado
      const kickPattern = this.highTension ? kickMandelao : kickCalm;
      if (kickPattern.has(step16)) {
        const isDownbeat = step16 === 0 || step16 === 8;
        this.playToneOnBus(
          this.musicBus,
          this.highTension ? 124 : 138,
          isDownbeat ? 0.16 : 0.12,
          "sine",
          isDownbeat ? 0.068 : 0.052,
          0,
          this.highTension ? 38 : 44
        );
      }

      // 2. Atabaque / Tamborzão sincopado
      if (tamborzaoSlap.has(step16)) {
        const pitchHi = step16 === 6 || step16 === 14 ? 220 : 185;
        this.playToneOnBus(this.musicBus, pitchHi, 0.09, "triangle", 0.036, 0, 102);
        this.playFilteredNoiseOnBus(this.musicBus, 0.03, 0.018, 0, "bandpass", 1650, 2.0);
      }

      // 3. Palma seca discreta
      if (clapSteps.has(step16)) {
        this.playFilteredNoiseOnBus(this.musicBus, 0.06, 0.022, 0, "bandpass", 1450, 1.4);
        this.playToneOnBus(this.musicBus, 180, 0.04, "sine", 0.016, 0, 105);
      }

      // 4. Chocalho sutil
      if (step16 % 2 === 1) {
        const accent = step16 === 3 || step16 === 11 ? 0.011 : 0.006;
        this.playFilteredNoiseOnBus(this.musicBus, 0.022, accent, 0, "highpass", 6200, 0.9);
      }

      // 5. Linha melódica suave (sem onda quadrada estridente)
      if (this.highTension) {
        const bassFreq = mandelaoBass[step32];
        if (bassFreq) {
          this.playToneOnBus(this.musicBus, bassFreq, 0.19, "triangle", 0.036, 0, bassFreq * 0.96);
        }
        if (step32 === 24) {
          this.playToneOnBus(this.musicBus, 659.25, 0.12, "sine", 0.014, 0, 622.25);
        }
      } else {
        const melFreq = funkMelody[step32];
        if (melFreq) {
          this.playToneOnBus(this.musicBus, melFreq, 0.13, "sine", 0.02, 0, melFreq * 0.994);
          this.playToneOnBus(this.musicBus, melFreq * 2, 0.05, "sine", 0.006);
        }
      }

      this.musicStep++;
    }, 115);
  }

  public stopAmbientLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  /**
   * Prepara texto para o fallback inteligente em frases naturais com pausas reais.
   */
  private prepareGauchoSpeechText(raw: string): string {
    return raw
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
      .replace(/#[A-Za-zÀ-ÿ0-9_]+/g, "")
      .replace(/\(\s*[+-]\d+[^)]*\)/g, "")
      .replace(/\r?\n+/g, ". ")
      .replace(/\.{2,}/g, ". ")
      .replace(/°C/g, " graus")
      .replace(/\bRMPA\b/g, "Região Metropolitana de Porto Alegre")
      .replace(/\bBR-116\b/gi, "B R cento e dezesseis")
      .replace(/\bBR-290\b/gi, "B R duzentos e noventa")
      .replace(/\bRS-118\b/gi, "R S cento e dezoito")
      .replace(/\bPOA\b/g, "Porto Alegre")
      .replace(/\bMNLM\b/g, "M N L M")
      .replace(/\bUBS\b/g, "posto de saúde")
      .replace(/\bUS\b/g, "unidade de saúde")
      .replace(/\bEMEF\b/g, "escola municipal")
      .replace(/\bCPI\b/g, "C P I")
      .replace(/\bPJ\b/g, "P J")
      .replace(/\bVIP\b/g, "vípi")
      .replace(/\b(\d+(?:,\d+)?)x\b/gi, "$1 vezes")
      .replace(/R\$\s?([\d.]+)/g, (_, num: string) => `${num} reais`)
      .replace(/\s+/g, " ")
      .trim();
  }

  /**
   * Quebra um texto longo em trechos curtos/naturais para o fallback nunca soar mecânico.
   */
  private splitIntoNaturalPhrases(cleaned: string): string[] {
    const rawParts = cleaned
      .split(/(?<=[.!?])\s+|\s*;\s*/)
      .map((s) => s.trim())
      .filter(Boolean);

    const chunks: string[] = [];
    for (const part of rawParts) {
      if (part.length <= 95) {
        chunks.push(part);
      } else {
        // Subdivide frases muito longas na vírgula ou dois-pontos mais próximo do meio
        const sub = part.split(/(?<=[,:])\s+/).filter(Boolean);
        let acc = "";
        for (const piece of sub) {
          if (acc && acc.length + piece.length > 88) {
            chunks.push(acc.trim());
            acc = piece;
          } else {
            acc = acc ? `${acc} ${piece}` : piece;
          }
        }
        if (acc.trim()) chunks.push(acc.trim());
      }
    }
    return chunks;
  }

  private pickBestPortugueseVoice(gender: "m" | "f" = "m"): SpeechSynthesisVoice | null {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const all = this.cachedVoices.length ? this.cachedVoices : window.speechSynthesis.getVoices() || [];
    if (!all.length) return null;

    const ptBr = all.filter((v) => /pt[-_]?br/i.test(v.lang));
    const pool = ptBr.length ? ptBr : all.filter((v) => /^pt/i.test(v.lang));
    if (!pool.length) return null;

    const femaleHints = /(francisca|thalita|brenda|leticia|luciana|maria|elza|giovanna|manuela|yara|female|femin)/i;
    const maleHints = /(antonio|donato|fabio|humberto|daniel|julio|nicolau|valerio|felipe|ricardo|male|mascul)/i;
    const neuralScore = (v: SpeechSynthesisVoice): number => {
      let score = 0;
      if (/(natural|neural|online)/i.test(v.name)) score += 6;
      if (/google/i.test(v.name)) score += 4;
      if (/microsoft/i.test(v.name)) score += 3;
      if (gender === "f" ? femaleHints.test(v.name) : maleHints.test(v.name)) score += 5;
      if (/pt[-_]?br/i.test(v.lang)) score += 2;
      return score;
    };

    const ranked = [...pool].sort((a, b) => neuralScore(b) - neuralScore(a));
    return ranked[0] || null;
  }

  /**
   * Narra um diálogo priorizando voz humana neural pré-renderizada (.mp3 em /assets/audio/cutscenes/).
   * Se o clipe for dinâmico ou estiver offline, aciona fallback inteligente por frase com pausas naturais.
   */
  public narrate(text: string, opts: NarrateOptions = {}): void {
    if (this.muted || this.voiceMuted) return;

    this.stopNarration();
    const token = this.narrationToken;

    if (opts.clipId && PRE_RENDERED_VOICE_CLIPS.has(opts.clipId)) {
      this.playPrerenderedVoice(opts.clipId, token, text, opts);
      return;
    }

    this.playChunkedSpeechFallback(text, opts, token);
  }

  private playPrerenderedVoice(
    clipId: string,
    token: number,
    fallbackText: string,
    opts: NarrateOptions
  ): void {
    const url = `/assets/audio/cutscenes/${clipId}.mp3`;
    const audio = new Audio(url);
    audio.preload = "auto";
    audio.volume = 0.0;
    this.activeVoiceEl = audio;

    let started = false;

    const fadeInVoice = () => {
      let tStart: number | null = null;
      const durMs = 45;
      const step = (now: number) => {
        if (this.narrationToken !== token || this.activeVoiceEl !== audio) return;
        if (tStart === null) tStart = now;
        const p = Math.max(0, Math.min(1, (now - tStart) / durMs));
        audio.volume = p;
        if (p < 1) {
          this.voiceFadeRaf = window.requestAnimationFrame(step);
        } else {
          this.voiceFadeRaf = null;
        }
      };
      this.voiceFadeRaf = window.requestAnimationFrame(step);
    };

    audio.onplay = () => {
      if (this.narrationToken !== token) {
        audio.pause();
        return;
      }
      started = true;
      this.setSpeaking(true);
      fadeInVoice();
    };

    audio.onended = () => {
      if (this.narrationToken !== token) return;
      if (this.activeVoiceEl === audio) this.activeVoiceEl = null;
      this.setSpeaking(false);
      if (opts.onEnd) opts.onEnd();
    };

    audio.onerror = () => {
      if (this.narrationToken !== token) return;
      if (this.activeVoiceEl === audio) this.activeVoiceEl = null;
      this.setSpeaking(false);
      if (!started) {
        this.playChunkedSpeechFallback(fallbackText, opts, token);
      }
    };

    const p = audio.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        if (this.narrationToken !== token) return;
        if (this.activeVoiceEl === audio) this.activeVoiceEl = null;
        this.setSpeaking(false);
        this.playChunkedSpeechFallback(fallbackText, opts, token);
      });
    }
  }

  private playChunkedSpeechFallback(
    text: string,
    opts: NarrateOptions,
    token: number
  ): void {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const cleaned = this.prepareGauchoSpeechText(text);
    if (!cleaned) return;

    const phrases = this.splitIntoNaturalPhrases(cleaned);
    if (!phrases.length) return;

    const gender = opts.gender || "m";
    const voice = this.pickBestPortugueseVoice(gender);
    const baseRate = Math.min(1.06, Math.max(0.92, opts.rate ?? 0.99));
    const basePitch =
      typeof opts.pitch === "number"
        ? Math.min(1.12, Math.max(0.84, opts.pitch))
        : gender === "f"
          ? 1.04
          : 0.92;

    let idx = 0;

    const speakNext = () => {
      if (this.narrationToken !== token || this.muted || this.voiceMuted) {
        this.setSpeaking(false);
        return;
      }
      if (idx >= phrases.length) {
        this.setSpeaking(false);
        if (opts.onEnd) opts.onEnd();
        return;
      }

      const chunk = phrases[idx++];
      try {
        const utter = new SpeechSynthesisUtterance(chunk);
        utter.lang = "pt-BR";
        if (voice) utter.voice = voice;
        utter.rate = baseRate;
        utter.pitch = basePitch;
        utter.volume = 1.0;

        utter.onstart = () => {
          if (this.narrationToken === token) this.setSpeaking(true);
        };
        utter.onend = () => {
          if (this.narrationToken !== token) return;
          if (idx >= phrases.length) {
            this.setSpeaking(false);
            if (opts.onEnd) opts.onEnd();
            return;
          }
          // Pausa respiratória natural entre frases (240ms a 380ms)
          const endsStrong = /[.!?]$/.test(chunk);
          const pauseMs = endsStrong ? 310 + Math.floor(Math.random() * 80) : 220 + Math.floor(Math.random() * 60);
          this.fallbackChunkTimer = window.setTimeout(speakNext, pauseMs);
        };
        utter.onerror = () => {
          if (this.narrationToken === token) this.setSpeaking(false);
        };

        this.setSpeaking(true);
        window.speechSynthesis.speak(utter);
      } catch {
        this.setSpeaking(false);
      }
    };

    speakNext();
  }

  /**
   * Interrompe IMEDIATAMENTE qualquer narração ativa (.mp3 ou fallback) — zero sobreposição.
   */
  public stopNarration(): void {
    this.narrationToken++;

    if (this.voiceFadeRaf !== null) {
      window.cancelAnimationFrame(this.voiceFadeRaf);
      this.voiceFadeRaf = null;
    }

    if (this.fallbackChunkTimer !== null) {
      window.clearTimeout(this.fallbackChunkTimer);
      this.fallbackChunkTimer = null;
    }

    if (this.activeVoiceEl) {
      try {
        this.activeVoiceEl.onplay = null;
        this.activeVoiceEl.onended = null;
        this.activeVoiceEl.onerror = null;
        this.activeVoiceEl.pause();
        this.activeVoiceEl.currentTime = 0;
        this.activeVoiceEl.src = "";
      } catch {
        // ignore
      }
      this.activeVoiceEl = null;
    }

    this.setSpeaking(false);

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }
}

export const audioManager = new AudioManager();
