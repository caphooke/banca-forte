import { Howl, Howler } from "howler";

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
  gender?: "m" | "f";
  pitch?: number;
  rate?: number;
  onEnd?: () => void;
}

/**
 * Gerenciador de Áudio Híbrido (Funk Brasileiro + Narração Gaúcha de Porto Alegre + SFX):
 * - Trilha procedural Funk Tamborzão (130 BPM) em modo normal e Funk Mandelão/Proibidão em modo tensão/polícia.
 * - Narração falada via Web Speech API (pt-BR) com seleção inteligente de voz masculina/feminina,
 *   tratamento fonético para expressões da RMPA/Porto Alegre e ducking automático da batida enquanto fala.
 * - Suporta também faixas reais (.mp3/.ogg) via Howler.js se colocadas em public/assets/audio/.
 */
class AudioManager {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private musicMuted: boolean = false;
  private voiceMuted: boolean = false;
  private musicTimer: number | null = null;
  private musicStep: number = 0;
  private highTension: boolean = false;
  private isSpeaking: boolean = false;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private customHowls: Partial<Record<SfxName, Howl>> = {};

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
    try { localStorage.setItem("ve_sfx_muted", this.muted ? "1" : "0"); } catch {}
    if (this.muted) {
      this.stopAmbientLoop();
      this.stopNarration();
    } else if (!this.musicMuted) {
      this.startAmbientLoop();
    }
    return this.muted;
  }

  public toggleMusic(): boolean {
    this.musicMuted = !this.musicMuted;
    try { localStorage.setItem("ve_music_muted", this.musicMuted ? "1" : "0"); } catch {}
    if (this.musicMuted) this.stopAmbientLoop();
    else if (!this.muted) this.startAmbientLoop();
    return this.musicMuted;
  }

  public toggleVoice(): boolean {
    this.voiceMuted = !this.voiceMuted;
    try { localStorage.setItem("ve_voice_muted", this.voiceMuted ? "1" : "0"); } catch {}
    if (this.voiceMuted) this.stopNarration();
    return this.voiceMuted;
  }

  public setTensionMode(active: boolean): void {
    this.highTension = active;
  }

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    if (!this.ctx) this.ctx = new AC();
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    dur: number,
    type: OscillatorType = "sine",
    vol = 0.08,
    delay = 0,
    freqEnd?: number
  ): void {
    const c = this.getCtx();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (typeof freqEnd === "number") {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private playFilteredNoise(
    dur: number,
    vol = 0.04,
    delay = 0,
    filterType: BiquadFilterType = "bandpass",
    filterFreq = 1400,
    q = 1.2
  ): void {
    const c = this.getCtx();
    if (!c) return;
    const sampleRate = c.sampleRate;
    const len = Math.max(1, Math.floor(sampleRate * dur));
    const buffer = c.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;
    filter.Q.value = q;
    const gain = c.createGain();
    const t0 = c.currentTime + delay;
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(t0);
  }

  private playNoise(dur: number, vol = 0.04, delay = 0): void {
    this.playFilteredNoise(dur, vol, delay, "bandpass", 1400, 1.0);
  }

  public play(name: SfxName): void {
    if (this.muted) return;

    const custom = this.customHowls[name];
    if (custom) {
      custom.play();
      return;
    }

    switch (name) {
      case "click":
        this.playTone(540, 0.045, "triangle", 0.045);
        break;
      case "stamp":
        this.playNoise(0.06, 0.08, 0);
        this.playTone(165, 0.09, "triangle", 0.11, 0, 72);
        break;
      case "cash":
        this.playTone(987.77, 0.08, "sine", 0.075, 0);
        this.playTone(1318.51, 0.18, "sine", 0.085, 0.075);
        this.playTone(1975.53, 0.22, "triangle", 0.04, 0.14);
        break;
      case "loss":
        this.playTone(311, 0.14, "sawtooth", 0.05, 0, 260);
        this.playTone(233, 0.24, "sawtooth", 0.055, 0.13, 175);
        break;
      case "alert":
        this.playTone(680, 0.1, "square", 0.045, 0);
        this.playTone(510, 0.14, "square", 0.045, 0.12);
        break;
      case "siren":
        this.playTone(520, 0.28, "sawtooth", 0.055, 0, 920);
        this.playTone(920, 0.28, "sawtooth", 0.055, 0.28, 520);
        this.playTone(520, 0.28, "sawtooth", 0.045, 0.56, 880);
        break;
      case "levelUp":
        this.playTone(523.25, 0.11, "triangle", 0.085, 0);
        this.playTone(659.25, 0.11, "triangle", 0.085, 0.09);
        this.playTone(783.99, 0.12, "triangle", 0.09, 0.18);
        this.playTone(1046.5, 0.34, "triangle", 0.1, 0.28);
        break;
      case "radio":
        this.playNoise(0.14, 0.05, 0);
        this.playTone(1120, 0.05, "sine", 0.04, 0.04);
        this.playTone(880, 0.06, "sine", 0.04, 0.1);
        break;
      case "tension":
        this.playTone(110, 0.45, "sawtooth", 0.05, 0, 98);
        this.playTone(164.8, 0.45, "triangle", 0.04, 0.05, 155);
        break;
      case "drawTick":
        this.playTone(620 + Math.random() * 180, 0.035, "triangle", 0.055);
        break;
      case "drawReveal":
        this.playTone(587.33, 0.08, "triangle", 0.075, 0);
        this.playTone(880, 0.18, "sine", 0.085, 0.06);
        break;
      case "typeBlip":
        this.playTone(420 + Math.random() * 90, 0.022, "sine", 0.018);
        break;
    }
  }

  /**
   * Trilha Sonora de Funk Brasileiro (130 BPM):
   * - Modo Normal: Funk Tamborzão + melodia sincopada de baile (RMPA/PoA).
   * - Modo Tensão (Calor >= 65% ou cena policial): Funk Mandelão grave/sombrio.
   * - Faz ducking automático (abaixa o volume em 60%) enquanto a narração gaúcha está falando.
   */
  public startAmbientLoop(): void {
    if (this.muted || this.musicMuted || this.musicTimer !== null) return;

    // 32 steps = 2 compassos de 16 semicolcheias (~130 BPM -> 115ms por step)
    const kickCalm = new Set([0, 3, 6, 8, 11, 14]);
    const kickMandelao = new Set([0, 3, 6, 10, 12, 14]);
    const tamborzaoSlap = new Set([3, 6, 11, 14]);
    const clapSteps = new Set([4, 12]);

    // Riff melódico Funk Ostentação/Baile em Ré menor (32 steps)
    const funkMelody: Record<number, number> = {
      0: 293.66,  // D4
      3: 349.23,  // F4
      6: 392.0,   // G4
      8: 440.0,   // A4
      11: 392.0,  // G4
      14: 349.23, // F4
      16: 293.66, // D4
      19: 349.23, // F4
      22: 440.0,  // A4
      24: 523.25, // C5
      27: 440.0,  // A4
      30: 392.0   // G4
    };

    // Sub-bass pesado Funk Mandelão (E Phrygian escuro)
    const mandelaoBass: Record<number, number> = {
      0: 82.41,   // E2
      3: 87.31,   // F2
      6: 82.41,   // E2
      10: 73.42,  // D2
      12: 82.41,  // E2
      16: 82.41,  // E2
      19: 98.0,   // G2
      22: 87.31,  // F2
      26: 82.41,  // E2
      30: 73.42   // D2
    };

    this.musicTimer = window.setInterval(() => {
      if (this.muted || this.musicMuted) return;
      const step16 = this.musicStep % 16;
      const step32 = this.musicStep % 32;
      const duck = this.isSpeaking ? 0.35 : 1.0;

      // 1. Bumbo 808 grave do Funk
      const kickPattern = this.highTension ? kickMandelao : kickCalm;
      if (kickPattern.has(step16)) {
        const isDownbeat = step16 === 0 || step16 === 8;
        this.playTone(
          this.highTension ? 132 : 148,
          isDownbeat ? 0.16 : 0.12,
          "sine",
          (isDownbeat ? 0.085 : 0.068) * duck,
          0,
          this.highTension ? 38 : 44
        );
      }

      // 2. Atabaque / Tamborzão sincopado ("tum-tá-tum-tá")
      if (tamborzaoSlap.has(step16)) {
        const pitchHi = step16 === 6 || step16 === 14 ? 235 : 195;
        this.playTone(pitchHi, 0.095, "triangle", 0.048 * duck, 0, 108);
        this.playFilteredNoise(0.032, 0.024 * duck, 0, "bandpass", 1850, 2.2);
      }

      // 3. Palmas / Caixa seca do baile
      if (clapSteps.has(step16)) {
        this.playFilteredNoise(0.065, 0.032 * duck, 0, "bandpass", 1600, 1.5);
        this.playTone(190, 0.045, "triangle", 0.022 * duck, 0, 110);
      }

      // 4. Chocalho / Hi-hat rápido
      if (step16 % 2 === 1) {
        const accent = step16 === 3 || step16 === 11 ? 0.015 : 0.009;
        this.playFilteredNoise(0.025, accent * duck, 0, "highpass", 6800, 0.9);
      }

      // 5. Melodia / Baixo característico
      if (this.highTension) {
        const bassFreq = mandelaoBass[step32];
        if (bassFreq) {
          this.playTone(bassFreq, 0.19, "sawtooth", 0.034 * duck, 0, bassFreq * 0.94);
        }
        // Apito/Sino tenso de mandelão no compasso 2
        if (step32 === 24) {
          this.playTone(659.25, 0.11, "square", 0.016 * duck, 0, 622.25);
        }
      } else {
        const melFreq = funkMelody[step32];
        if (melFreq) {
          this.playTone(melFreq, 0.13, "triangle", 0.024 * duck, 0, melFreq * 0.992);
          // Harmônico metálico sutil estilo funk melódico
          this.playTone(melFreq * 2, 0.055, "sine", 0.009 * duck);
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
   * Prepara o texto para leitura natural com ritmo de Porto Alegre / RMPA.
   */
  private prepareGauchoSpeechText(raw: string): string {
    return raw
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
      .replace(/#[A-Za-zÀ-ÿ0-9_]+/g, "")
      .replace(/\r?\n+/g, ", ")
      .replace(/\.{2,}/g, ", ")
      .replace(/°C/g, " graus")
      .replace(/\bRMPA\b/g, "Região Metropolitana de Porto Alegre")
      .replace(/\bBR-116\b/gi, "B R cento e dezesseis")
      .replace(/\bBR-290\b/gi, "B R duzentos e noventa")
      .replace(/\bRS-118\b/gi, "R S cento e dezoito")
      .replace(/\bPOA\b/g, "Porto Alegre")
      .replace(/\bUBS\b/g, "posto de saúde")
      .replace(/\bUS\b/g, "unidade de saúde")
      .replace(/\bEMEF\b/g, "escola municipal")
      .replace(/\bCPI\b/g, "C P I")
      .replace(/\bVIP\b/g, "vípi")
      .replace(/\b(\d+(?:,\d+)?)x\b/gi, "$1 vezes")
      .replace(/R\$\s?([\d.]+)/g, (_, num: string) => `${num.replace(/\./g, "")} reais`)
      .replace(/\s+/g, " ")
      .trim();
  }

  private pickPortugueseVoice(gender: "m" | "f" = "m"): SpeechSynthesisVoice | null {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const all = this.cachedVoices.length ? this.cachedVoices : window.speechSynthesis.getVoices() || [];
    if (!all.length) return null;

    const ptBr = all.filter((v) => /pt[-_]?br/i.test(v.lang));
    const pool = ptBr.length ? ptBr : all.filter((v) => /^pt/i.test(v.lang));
    if (!pool.length) return null;

    const femaleHints = /(francisca|thalita|maria|luciana|leila|elza|brenda|giovanna|manuela|yara|female|femin)/i;
    const maleHints = /(antonio|daniel|humberto|fabio|donato|julio|nicolau|valerio|felipe|ricardo|male|mascul)/i;

    const preferred = pool.find((v) => (gender === "f" ? femaleHints.test(v.name) : maleHints.test(v.name)));
    if (preferred) return preferred;

    // Prefere vozes neurais / Google se houver
    const neural = pool.find((v) => /(natural|neural|google|microsoft)/i.test(v.name));
    return neural || pool[0];
  }

  /**
   * Narra um diálogo em Português do Brasil (estilo Porto Alegre / RMPA).
   */
  public narrate(text: string, opts: NarrateOptions = {}): void {
    if (this.muted || this.voiceMuted) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    this.stopNarration();

    const cleaned = this.prepareGauchoSpeechText(text);
    if (!cleaned) return;

    try {
      const utter = new SpeechSynthesisUtterance(cleaned);
      utter.lang = "pt-BR";
      const gender = opts.gender || "m";
      const voice = this.pickPortugueseVoice(gender);
      if (voice) utter.voice = voice;

      // Cadência típica de Porto Alegre: firme, direta e ligeiramente cantada
      utter.rate = opts.rate ?? 1.03;
      if (typeof opts.pitch === "number") {
        utter.pitch = opts.pitch;
      } else {
        utter.pitch = gender === "f" ? 1.08 : 0.92;
      }
      utter.volume = 1.0;

      utter.onstart = () => {
        this.isSpeaking = true;
      };
      utter.onend = () => {
        this.isSpeaking = false;
        if (opts.onEnd) opts.onEnd();
      };
      utter.onerror = () => {
        this.isSpeaking = false;
      };

      this.isSpeaking = true;
      window.speechSynthesis.speak(utter);
    } catch {
      this.isSpeaking = false;
    }
  }

  public stopNarration(): void {
    this.isSpeaking = false;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export const audioManager = new AudioManager();
