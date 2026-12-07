import { audioManager } from "../audio/audioManager";

const INTRO_VIDEO_DESKTOP_SRC = "/video/intro_abertura.mp4";
const INTRO_VIDEO_MOBILE_SRC = "/video/intro_abertura_mobile.mp4";
let introVideoOpen = false;

function isMobileIntroViewport(): boolean {
  if (typeof window === "undefined") return false;
  const w = window.innerWidth || 0;
  const h = window.innerHeight || 0;
  const isPortraitPhone = w <= 768 && h >= w;
  const isSmallScreen = w <= 640;
  const isMobileUA = /Android|iPhone|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent || "");
  return isPortraitPhone || isSmallScreen || (isMobileUA && h >= w);
}

export function getIntroVideoSrc(): string {
  return isMobileIntroViewport() ? INTRO_VIDEO_MOBILE_SRC : INTRO_VIDEO_DESKTOP_SRC;
}

export function isIntroVideoOpen(): boolean {
  return introVideoOpen;
}

export function playIntroVideo(onComplete?: () => void): void {
  if (introVideoOpen) return;
  introVideoOpen = true;

  // Pausa trilha e narração enquanto o vídeo de abertura roda
  audioManager.stopAmbientLoop();
  audioManager.stopNarration();

  // Remove overlay anterior caso exista
  document.getElementById("ve-intro-video-overlay")?.remove();

  const mobileMode = isMobileIntroViewport();
  const videoSrc = mobileMode ? INTRO_VIDEO_MOBILE_SRC : INTRO_VIDEO_DESKTOP_SRC;

  const overlay = document.createElement("div");
  overlay.id = "ve-intro-video-overlay";
  overlay.className = `ve-intro-video-overlay${mobileMode ? " is-mobile-video" : ""}`;
  overlay.innerHTML = `
    <div class="ve-intro-video-stage">
      <video
        id="ve-intro-video-el"
        class="ve-intro-video-el"
        src="${videoSrc}"
        playsinline
        webkit-playsinline
        preload="auto"
      ></video>

      <div class="ve-intro-video-topbar">
        <div class="ve-intro-video-badge">
          <span class="material-symbols-rounded">movie</span>
          <span>BANCA FORTE • IMPÉRIO DA RMPA</span>
        </div>

        <div class="ve-intro-video-controls">
          <button type="button" class="ve-intro-btn ve-intro-btn-sound" id="ve-intro-sound-btn" title="Ligar ou silenciar o som do vídeo">
            <span class="material-symbols-rounded" id="ve-intro-sound-icon">volume_up</span>
            <span id="ve-intro-sound-lbl">Som Ligado</span>
          </button>
          <button type="button" class="ve-intro-btn ve-intro-btn-skip" id="ve-intro-skip-btn" title="Pular vídeo e entrar no jogo (Esc)">
            <span>Pular Abertura</span>
            <span class="material-symbols-rounded">skip_next</span>
          </button>
        </div>
      </div>

      <button type="button" class="ve-intro-unmute-cta" id="ve-intro-unmute-cta" style="display:none;">
        <span class="material-symbols-rounded">volume_up</span>
        <span>Clique para ativar o som da abertura</span>
      </button>

      <div class="ve-intro-progress-track">
        <div class="ve-intro-progress-fill" id="ve-intro-progress-fill"></div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const video = overlay.querySelector("#ve-intro-video-el") as HTMLVideoElement;
  const soundBtn = overlay.querySelector("#ve-intro-sound-btn") as HTMLButtonElement;
  const soundIcon = overlay.querySelector("#ve-intro-sound-icon") as HTMLElement;
  const soundLbl = overlay.querySelector("#ve-intro-sound-lbl") as HTMLElement;
  const unmuteCta = overlay.querySelector("#ve-intro-unmute-cta") as HTMLButtonElement;
  const skipBtn = overlay.querySelector("#ve-intro-skip-btn") as HTMLButtonElement;
  const progressFill = overlay.querySelector("#ve-intro-progress-fill") as HTMLElement;

  let finished = false;

  const syncSoundUI = () => {
    if (video.muted) {
      soundIcon.innerText = "volume_off";
      soundLbl.innerText = "Ativar Som";
      soundBtn.classList.add("needs-sound");
      unmuteCta.style.display = "inline-flex";
    } else {
      soundIcon.innerText = "volume_up";
      soundLbl.innerText = "Som Ligado";
      soundBtn.classList.remove("needs-sound");
      unmuteCta.style.display = "none";
    }
  };

  const unmuteAndPlay = () => {
    video.muted = false;
    video.volume = 1;
    video.play().catch(() => {});
    syncSoundUI();
  };

  const cleanupAndFinish = (userInteracted: boolean) => {
    if (finished) return;
    finished = true;
    introVideoOpen = false;
    window.removeEventListener("keydown", onKeyDown);
    try {
      video.pause();
    } catch {}
    overlay.classList.add("closing");
    window.setTimeout(() => {
      overlay.remove();
      if (userInteracted && !audioManager.isMuted() && !audioManager.isMusicMuted()) {
        audioManager.startAmbientLoop();
      }
      if (onComplete) onComplete();
    }, 280);
  };

  const onKeyDown = (ev: KeyboardEvent) => {
    if (ev.key === "Escape") {
      ev.preventDefault();
      cleanupAndFinish(true);
    }
  };
  window.addEventListener("keydown", onKeyDown);

  soundBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    video.muted = !video.muted;
    if (!video.muted) {
      video.volume = 1;
      video.play().catch(() => {});
    }
    syncSoundUI();
  });

  unmuteCta.addEventListener("click", (ev) => {
    ev.stopPropagation();
    unmuteAndPlay();
  });

  video.addEventListener("click", () => {
    if (video.muted) {
      unmuteAndPlay();
    } else if (video.paused) {
      video.play().catch(() => {});
    }
  });

  skipBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    cleanupAndFinish(true);
  });

  video.addEventListener("timeupdate", () => {
    if (video.duration && Number.isFinite(video.duration)) {
      const pct = Math.min(100, Math.max(0, (video.currentTime / video.duration) * 100));
      progressFill.style.width = `${pct.toFixed(1)}%`;
    }
  });

  video.addEventListener("ended", () => {
    progressFill.style.width = "100%";
    cleanupAndFinish(false);
  });

  video.addEventListener("error", () => {
    cleanupAndFinish(false);
  });

  // Tenta tocar com som; se o navegador exigir interação antes de tocar áudio, inicia mudo + botão pulsante
  video.muted = false;
  video.volume = 1;
  const playPromise = video.play();
  if (playPromise && typeof playPromise.then === "function") {
    playPromise
      .then(() => {
        syncSoundUI();
      })
      .catch(() => {
        video.muted = true;
        syncSoundUI();
        video.play().catch(() => {
          // Mesmo autoplay mudo bloqueado: mostra CTA para iniciar
          unmuteCta.style.display = "inline-flex";
          unmuteCta.querySelector("span:last-child")!.textContent = "Clique para reproduzir a abertura";
        });
      });
  } else {
    syncSoundUI();
  }
}
