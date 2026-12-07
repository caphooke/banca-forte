import { audioManager } from "../audio/audioManager";
import {
  isFirebaseReady,
  loginWithEmail,
  loginWithGoogle,
  logoutUser,
  registerWithEmail,
  sendResetPassword,
  translateFirebaseError,
  type CloudUserProfile
} from "../firebase/authService";

type AuthMode = "login" | "register" | "reset";

const GOOGLE_G_SVG = `
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
  </svg>
`;

export function closeAuthOverlay(): void {
  document.getElementById("ve-auth-overlay")?.remove();
}

export function showAccountBlockedOverlay(profile: CloudUserProfile): void {
  closeAuthOverlay();
  const isBanned = profile.status === "banned";
  const overlay = document.createElement("div");
  overlay.id = "ve-auth-overlay";
  overlay.className = "ve-auth-overlay";
  overlay.innerHTML = `
    <div class="ve-auth-card ve-auth-blocked-card">
      <div class="ve-auth-badge tone-danger">${isBanned ? "CONTA BANIDA" : "CONTA SUSPENSA"}</div>
      <h2 class="ve-auth-title">Acesso Interrompido</h2>
      <p class="ve-auth-sub">
        A conta <strong>${profile.email}</strong> está atualmente
        <strong>${isBanned ? "banida" : "suspensa"}</strong> pela administração do Banca Forte — Império da RMPA.
      </p>
      ${
        profile.adminNote
          ? `<div class="ve-auth-note-box"><strong>Motivo informado:</strong> ${escapeHtml(profile.adminNote)}</div>`
          : ""
      }
      <button type="button" class="ve-auth-submit-btn" id="ve-auth-blocked-logout">
        <span class="material-symbols-rounded">logout</span>
        <span>Sair e trocar de conta</span>
      </button>
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.querySelector("#ve-auth-blocked-logout")?.addEventListener("click", async () => {
    audioManager.play("click");
    await logoutUser();
    openAuthOverlay();
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function openAuthOverlay(initialMsg?: string): void {
  closeAuthOverlay();

  let mode: AuthMode = "login";
  let busy = false;

  const overlay = document.createElement("div");
  overlay.id = "ve-auth-overlay";
  overlay.className = "ve-auth-overlay";
  document.body.appendChild(overlay);

  const render = (feedback?: { type: "error" | "ok"; text: string }) => {
    const ready = isFirebaseReady();
    overlay.innerHTML = `
      <div class="ve-auth-card">
        <div class="ve-auth-head">
          <div class="ve-auth-avatar-ring">
            <img src="/avatars/avatar_bicheiro.png" alt="Banca Forte" />
          </div>
          <div>
            <div class="ve-auth-badge">ACESSO OFICIAL • BANCA FORTE RMPA</div>
            <h2 class="ve-auth-title">
              ${mode === "login" ? "Entrar no Império" : mode === "register" ? "Criar Conta de Jogador" : "Recuperar Senha"}
            </h2>
            <p class="ve-auth-sub">Salve sua banca na nuvem e jogue de qualquer lugar.</p>
          </div>
        </div>

        ${
          !ready
            ? `<div class="ve-auth-feedback error">Firebase ainda não configurado neste ambiente (.env). Adicione as chaves VITE_FIREBASE_* para habilitar o login.</div>`
            : ""
        }

        ${
          feedback
            ? `<div class="ve-auth-feedback ${feedback.type}">${escapeHtml(feedback.text)}</div>`
            : initialMsg
              ? `<div class="ve-auth-feedback ok">${escapeHtml(initialMsg)}</div>`
              : ""
        }

        <button type="button" class="ve-auth-google-btn" id="ve-auth-google" ${busy || !ready ? "disabled" : ""}>
          ${GOOGLE_G_SVG}
          <span>${busy ? "Conectando..." : "Continuar com Conta do Google"}</span>
        </button>

        <div class="ve-auth-divider"><span>ou use seu e-mail</span></div>

        <div class="ve-auth-tabs" role="tablist">
          <button type="button" class="ve-auth-tab ${mode === "login" ? "active" : ""}" data-auth-mode="login">Entrar</button>
          <button type="button" class="ve-auth-tab ${mode === "register" ? "active" : ""}" data-auth-mode="register">Criar Conta</button>
          <button type="button" class="ve-auth-tab ${mode === "reset" ? "active" : ""}" data-auth-mode="reset">Esqueci a Senha</button>
        </div>

        <form id="ve-auth-form" class="ve-auth-form" autocomplete="on">
          ${
            mode === "register"
              ? `
                <label class="ve-auth-field">
                  <span>Seu Nome ou Apelido</span>
                  <input id="ve-auth-name" type="text" maxlength="60" placeholder="Ex.: Beto da Serra" required ${busy ? "disabled" : ""} />
                </label>
              `
              : ""
          }
          <label class="ve-auth-field">
            <span>E-mail</span>
            <input id="ve-auth-email" type="email" maxlength="160" placeholder="voce@email.com" required autocomplete="email" ${busy ? "disabled" : ""} />
          </label>

          ${
            mode !== "reset"
              ? `
                <label class="ve-auth-field">
                  <span>Senha</span>
                  <input id="ve-auth-pass" type="password" minlength="6" placeholder="${mode === "register" ? "Mínimo 6 caracteres" : "Sua senha"}" required autocomplete="${mode === "register" ? "new-password" : "current-password"}" ${busy ? "disabled" : ""} />
                </label>
              `
              : ""
          }

          <button type="submit" class="ve-auth-submit-btn" ${busy || !ready ? "disabled" : ""}>
            <span class="material-symbols-rounded">${mode === "login" ? "login" : mode === "register" ? "person_add" : "mail"}</span>
            <span>
              ${
                busy
                  ? "Processando..."
                  : mode === "login"
                    ? "Entrar com E-mail"
                    : mode === "register"
                      ? "Criar Minha Conta"
                      : "Enviar Link de Redefinição"
              }
            </span>
          </button>
        </form>

        <div class="ve-auth-foot">
          <span class="material-symbols-rounded" style="font-size:15px;">verified_user</span>
          <span>Autenticação protegida por Firebase Auth &amp; Firestore</span>
        </div>
      </div>
    `;

    overlay.querySelectorAll<HTMLButtonElement>("[data-auth-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        audioManager.play("click");
        mode = btn.dataset.authMode as AuthMode;
        initialMsg = undefined;
        render();
      });
    });

    overlay.querySelector("#ve-auth-google")?.addEventListener("click", async () => {
      if (busy) return;
      audioManager.play("click");
      busy = true;
      render();
      try {
        await loginWithGoogle();
        // onAuthStateChanged assume o fluxo a partir daqui
      } catch (err) {
        busy = false;
        render({ type: "error", text: translateFirebaseError(err) });
      }
    });

    overlay.querySelector("#ve-auth-form")?.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (busy) return;
      const email = (overlay.querySelector("#ve-auth-email") as HTMLInputElement)?.value || "";
      const pass = (overlay.querySelector("#ve-auth-pass") as HTMLInputElement)?.value || "";
      const name = (overlay.querySelector("#ve-auth-name") as HTMLInputElement)?.value || "";

      audioManager.play("click");
      busy = true;
      render();

      try {
        if (mode === "login") {
          await loginWithEmail(email, pass);
        } else if (mode === "register") {
          await registerWithEmail(email, pass, name);
        } else {
          await sendResetPassword(email);
          busy = false;
          mode = "login";
          render({
            type: "ok",
            text: `Enviamos um link de redefinição de senha para ${email.trim()}. Confira sua caixa de entrada e spam.`
          });
          return;
        }
      } catch (err) {
        busy = false;
        render({ type: "error", text: translateFirebaseError(err) });
      }
    });
  };

  render();
}
