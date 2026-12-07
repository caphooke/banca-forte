import { audioManager } from "../audio/audioManager";
import { fmt } from "../core/engine";
import {
  adminDeleteUserRecord,
  adminListAuditLogs,
  adminListUsers,
  adminResetUserCampaign,
  adminSetUserStatus,
  getCurrentUser,
  isMasterAdminUser,
  translateFirebaseError,
  type AdminAuditLog,
  type CloudUserProfile,
  type UserStatus
} from "../firebase/authService";
import { MASTER_ADMIN_EMAIL } from "../firebase/config";

let cachedUsers: CloudUserProfile[] = [];
let cachedLogs: AdminAuditLog[] = [];
let searchQuery = "";
let statusFilter: "all" | UserStatus = "all";
let loadingAdmin = false;
let lastError = "";
let toastFn: (msg: string) => void = () => {};

function esc(s: string | null | undefined): string {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtDate(ts?: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== "function") return "—";
  try {
    return ts.toDate().toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return "—";
  }
}

export async function refreshMasterAdminData(toast?: (msg: string) => void): Promise<void> {
  if (toast) toastFn = toast;
  const container = document.getElementById("master-admin-root");
  if (!container) return;

  if (!isMasterAdminUser()) {
    renderMasterAdminView();
    return;
  }

  loadingAdmin = true;
  lastError = "";
  renderMasterAdminView();

  try {
    const [users, logs] = await Promise.all([adminListUsers(), adminListAuditLogs()]);
    cachedUsers = users;
    cachedLogs = logs;
  } catch (err) {
    lastError = translateFirebaseError(err);
  } finally {
    loadingAdmin = false;
    renderMasterAdminView();
  }
}

export function renderMasterAdminView(toast?: (msg: string) => void): void {
  if (toast) toastFn = toast;
  const container = document.getElementById("master-admin-root");
  if (!container) return;

  const me = getCurrentUser();
  if (!isMasterAdminUser(me)) {
    container.innerHTML = `
      <div class="m3-card" style="max-width:560px; margin:24px auto; text-align:center;">
        <span class="material-symbols-rounded" style="font-size:44px; color:var(--md-error);">gpp_bad</span>
        <h2 class="m3-title-lg" style="margin-top:8px;">Acesso Restrito ao Administrador Mestre</h2>
        <p class="m3-body-sm m3-muted" style="margin-top:6px;">
          Esta área é bloqueada no cliente e no servidor (Firestore Rules) exclusivamente para a conta verificada do proprietário do jogo.
        </p>
      </div>
    `;
    return;
  }

  const total = cachedUsers.length;
  const ativos = cachedUsers.filter((u) => u.status === "active").length;
  const bloqueados = cachedUsers.filter((u) => u.status !== "active").length;
  const googleCount = cachedUsers.filter((u) => u.provider === "google").length;
  const topPatrimonio = cachedUsers.reduce((mx, u) => Math.max(mx, Number(u.patrimonioTotal) || 0), 0);

  const q = searchQuery.trim().toLowerCase();
  const filtered = cachedUsers.filter((u) => {
    if (statusFilter !== "all" && u.status !== statusFilter) return false;
    if (!q) return true;
    return (
      (u.email || "").toLowerCase().includes(q) ||
      (u.displayName || "").toLowerCase().includes(q) ||
      (u.nomeBanca || "").toLowerCase().includes(q) ||
      (u.nomeChefe || "").toLowerCase().includes(q)
    );
  });

  container.innerHTML = `
    <div class="m3-card admin-hero-card">
      <div class="admin-hero-top">
        <div>
          <span class="m3-chip-tonal tone-bg-purple">PAINEL MESTRE • ACESSO EXCLUSIVO</span>
          <h2 class="m3-title-lg" style="margin-top:6px;">Gerenciamento de Usuários — Banca Forte RMPA</h2>
          <p class="m3-body-xs m3-muted">
            Logado como Administrador Mestre verificado: <strong>${esc(MASTER_ADMIN_EMAIL)}</strong> • Proteção ativa via <code>firestore.rules</code>
          </p>
        </div>
        <button type="button" class="m3-btn-filled m3-btn-sm" id="btn-admin-refresh" ${loadingAdmin ? "disabled" : ""}>
          <span class="material-symbols-rounded">refresh</span>
          <span>${loadingAdmin ? "Carregando..." : "Atualizar Dados"}</span>
        </button>
      </div>

      ${lastError ? `<div class="ve-auth-feedback error" style="margin-top:10px;">${esc(lastError)}</div>` : ""}

      <div class="admin-kpi-grid">
        <div class="m3-kpi-card">
          <span class="kpi-label">Total de Jogadores</span>
          <strong class="kpi-val tone-primary">${total}</strong>
          <span class="kpi-sub">${googleCount} Google • ${Math.max(0, total - googleCount)} E-mail</span>
        </div>
        <div class="m3-kpi-card">
          <span class="kpi-label">Contas Ativas</span>
          <strong class="kpi-val tone-green">${ativos}</strong>
          <span class="kpi-sub">Liberadas para jogar</span>
        </div>
        <div class="m3-kpi-card">
          <span class="kpi-label">Suspensas / Banidas</span>
          <strong class="kpi-val ${bloqueados > 0 ? "tone-red" : ""}">${bloqueados}</strong>
          <span class="kpi-sub">Bloqueadas no servidor</span>
        </div>
        <div class="m3-kpi-card">
          <span class="kpi-label">Maior Patrimônio</span>
          <strong class="kpi-val tone-amber">${fmt(topPatrimonio)}</strong>
          <span class="kpi-sub">Líder atual da RMPA</span>
        </div>
      </div>
    </div>

    <div class="m3-card">
      <div class="admin-toolbar">
        <input
          type="search"
          id="admin-search-input"
          class="admin-search-input"
          placeholder="Buscar por e-mail, nome do jogador ou nome da banca..."
          value="${esc(searchQuery)}"
        />
        <div class="admin-filter-pills">
          ${(["all", "active", "suspended", "banned"] as const)
            .map((st) => {
              const lbl =
                st === "all" ? "Todos" : st === "active" ? "Ativos" : st === "suspended" ? "Suspensos" : "Banidos";
              return `<button type="button" class="m3-btn-tonal-sm ${statusFilter === st ? "admin-pill-active" : ""}" data-admin-filter="${st}">${lbl}</button>`;
            })
            .join("")}
        </div>
      </div>

      <div class="admin-users-list">
        ${
          loadingAdmin && cachedUsers.length === 0
            ? `<div class="m3-body-sm m3-muted" style="padding:20px; text-align:center;">Carregando jogadores do Firestore...</div>`
            : filtered.length === 0
              ? `<div class="m3-body-sm m3-muted" style="padding:20px; text-align:center;">Nenhum usuário encontrado com este filtro.</div>`
              : filtered
                  .map((u) => {
                    const isSelf = me?.uid === u.uid || u.email?.toLowerCase() === MASTER_ADMIN_EMAIL;
                    const statusBadge =
                      u.status === "banned"
                        ? `<span class="m3-chip-tonal tone-bg-red">BANIDO</span>`
                        : u.status === "suspended"
                          ? `<span class="m3-chip-tonal" style="background:#fef3c7;color:#92400e;">SUSPENSO</span>`
                          : `<span class="m3-chip-tonal tone-bg-green">ATIVO</span>`;
                    const avatarSrc = u.photoURL || "/avatars/avatar_bicheiro.png";
                    return `
                      <div class="admin-user-row">
                        <div class="admin-user-main">
                          <img src="${esc(avatarSrc)}" alt="${esc(u.displayName)}" class="m3-avatar-md" referrerpolicy="no-referrer" />
                          <div style="min-width:0; flex:1;">
                            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                              <strong>${esc(u.displayName || u.nomeChefe || "Jogador")}</strong>
                              ${isSelf ? `<span class="m3-chip-tonal tone-bg-purple">👑 MESTRE</span>` : ""}
                              ${statusBadge}
                              <span class="m3-chip-tonal">${u.provider === "google" ? "Google" : "E-mail"}</span>
                            </div>
                            <div class="m3-body-xs m3-muted" style="word-break:break-all;">${esc(u.email)}</div>
                            <div class="admin-user-metrics">
                              <span>Banca: <strong>${esc(u.nomeBanca || "Banca Forte")}</strong> (${esc(u.cidadeInicial || "RMPA")})</span>
                              <span>Nível <strong>${u.nivelCampanha || 1}</strong> • Dia <strong>${u.dia || 1}</strong></span>
                              <span>Patrimônio: <strong class="tone-green">${fmt(u.patrimonioTotal || 0)}</strong></span>
                              <span>Pontos: <strong>${u.pontosAtivos || 1}</strong></span>
                              <span>Último acesso: <strong>${fmtDate(u.lastLoginAt)}</strong></span>
                            </div>
                            ${
                              u.adminNote
                                ? `<div class="m3-body-xs" style="margin-top:4px; color:var(--md-error);">Nota Admin: ${esc(u.adminNote)}</div>`
                                : ""
                            }
                          </div>
                        </div>

                        <div class="admin-user-actions">
                          ${
                            !isSelf && u.status === "active"
                              ? `<button type="button" class="m3-btn-tonal-sm" data-admin-action="suspend" data-uid="${esc(u.uid)}">⏸️ Suspender</button>`
                              : ""
                          }
                          ${
                            !isSelf && u.status !== "active"
                              ? `<button type="button" class="m3-btn-tonal-sm tone-bg-green" data-admin-action="activate" data-uid="${esc(u.uid)}">✅ Reativar</button>`
                              : ""
                          }
                          ${
                            !isSelf && u.status !== "banned"
                              ? `<button type="button" class="m3-btn-tonal-sm tone-bg-red" data-admin-action="ban" data-uid="${esc(u.uid)}">🚫 Banir</button>`
                              : ""
                          }
                          <button type="button" class="m3-btn-tonal-sm" data-admin-action="reset" data-uid="${esc(u.uid)}">🔄 Resetar Save</button>
                          ${
                            !isSelf
                              ? `<button type="button" class="m3-text-btn-danger" data-admin-action="delete" data-uid="${esc(u.uid)}">🗑️ Excluir</button>`
                              : ""
                          }
                        </div>
                      </div>
                    `;
                  })
                  .join("")
        }
      </div>
    </div>

    <div class="m3-card">
      <h3 class="m3-title-md">Log de Auditoria do Painel Mestre (Imutável)</h3>
      <div class="m3-body-xs m3-muted" style="margin-bottom:10px;">Últimas ações administrativas registradas no Firestore.</div>
      ${
        cachedLogs.length === 0
          ? `<div class="m3-body-xs m3-muted">Nenhuma ação de moderação registrada ainda.</div>`
          : `
            <div class="m3-table-wrap" style="max-height:260px;">
              <table class="m3-table">
                <thead>
                  <tr><th>Data</th><th>Ação</th><th>Usuário Alvo</th><th>Detalhes</th></tr>
                </thead>
                <tbody>
                  ${cachedLogs
                    .map(
                      (log) => `
                        <tr>
                          <td class="m3-mono-xs">${fmtDate(log.createdAt)}</td>
                          <td><span class="m3-chip-tonal">${esc(log.action)}</span></td>
                          <td>${esc(log.targetEmail || log.targetUid)}</td>
                          <td>${esc(log.details)}</td>
                        </tr>
                      `
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          `
      }
    </div>
  `;

  container.querySelector("#btn-admin-refresh")?.addEventListener("click", () => {
    audioManager.play("click");
    void refreshMasterAdminData(toastFn);
  });

  const searchEl = container.querySelector("#admin-search-input") as HTMLInputElement | null;
  if (searchEl) {
    searchEl.addEventListener("input", () => {
      searchQuery = searchEl.value;
      renderMasterAdminView();
      const refocused = document.getElementById("admin-search-input") as HTMLInputElement | null;
      if (refocused) {
        refocused.focus();
        refocused.setSelectionRange(searchQuery.length, searchQuery.length);
      }
    });
  }

  container.querySelectorAll<HTMLButtonElement>("[data-admin-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      audioManager.play("click");
      statusFilter = btn.dataset.adminFilter as "all" | UserStatus;
      renderMasterAdminView();
    });
  });

  container.querySelectorAll<HTMLButtonElement>("[data-admin-action]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const action = btn.dataset.adminAction;
      const uid = btn.dataset.uid || "";
      const target = cachedUsers.find((u) => u.uid === uid);
      if (!target) return;

      audioManager.play("click");
      try {
        if (action === "suspend") {
          const note = window.prompt(`Motivo da suspensão de ${target.email} (opcional):`, target.adminNote || "") ?? "";
          await adminSetUserStatus(target.uid, target.email, "suspended", note);
          toastFn(`Conta ${target.email} suspensa.`);
        } else if (action === "ban") {
          if (!window.confirm(`Tem certeza que deseja BANIR permanentemente ${target.email}?`)) return;
          const note = window.prompt(`Motivo do banimento de ${target.email}:`, target.adminNote || "Violação das regras do jogo") ?? "";
          await adminSetUserStatus(target.uid, target.email, "banned", note);
          toastFn(`Conta ${target.email} banida.`);
        } else if (action === "activate") {
          await adminSetUserStatus(target.uid, target.email, "active", "");
          toastFn(`Conta ${target.email} reativada!`);
        } else if (action === "reset") {
          if (!window.confirm(`Resetar a campanha e o save na nuvem de ${target.email} para o Dia 1?`)) return;
          await adminResetUserCampaign(target.uid, target.email, target.forceResetNonce || 0);
          toastFn(`Campanha de ${target.email} resetada remotamente.`);
        } else if (action === "delete") {
          if (!window.confirm(`Excluir o registro e o save de ${target.email} do Firestore?`)) return;
          await adminDeleteUserRecord(target.uid, target.email);
          toastFn(`Registro de ${target.email} removido.`);
        }
        await refreshMasterAdminData(toastFn);
      } catch (err) {
        toastFn(translateFirebaseError(err));
      }
    });
  });
}
