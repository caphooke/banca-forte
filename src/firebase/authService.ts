import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User
} from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp
} from "firebase/firestore";
import type { GameState } from "../types/game";
import { auth, db, firebaseConfigured, googleProvider, MASTER_ADMIN_EMAIL } from "./config";

export type UserStatus = "active" | "suspended" | "banned";
export type UserRole = "player" | "admin";

export interface CloudUserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  provider: "google" | "password";
  role: UserRole;
  status: UserStatus;
  adminNote: string;
  forceResetNonce: number;
  nomeChefe: string;
  nomeBanca: string;
  cidadeInicial: string;
  nivelCampanha: number;
  dia: number;
  caixaVivo: number;
  saldoLimpo: number;
  patrimonioTotal: number;
  pontosAtivos: number;
  credibilidade: number;
  calor: number;
  membroCupula: boolean;
  createdAt?: Timestamp | null;
  lastLoginAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AdminAuditLog {
  id: string;
  action: string;
  targetUid: string;
  targetEmail: string;
  details: string;
  actorEmail: string;
  createdAt?: Timestamp | null;
}

let currentUser: User | null = null;
let currentCloudProfile: CloudUserProfile | null = null;
let syncDebounceTimer: number | null = null;

export function isFirebaseReady(): boolean {
  return firebaseConfigured && Boolean(auth) && Boolean(db);
}

export function getCurrentUser(): User | null {
  return currentUser;
}

export function getCurrentCloudProfile(): CloudUserProfile | null {
  return currentCloudProfile;
}

/**
 * Verifica se o usuário autenticado é exatamente o Administrador Mestre com e-mail verificado.
 * Atenção: a autorização real no banco também é travada no servidor por firestore.rules.
 */
export function isMasterAdminUser(user: User | null = currentUser): boolean {
  if (!user || !user.email) return false;
  return user.email.trim().toLowerCase() === MASTER_ADMIN_EMAIL && Boolean(user.emailVerified);
}

export function translateFirebaseError(err: unknown): string {
  const code = (err as { code?: string })?.code || "";
  switch (code) {
    case "auth/invalid-email":
      return "E-mail inválido. Confira o endereço digitado.";
    case "auth/user-disabled":
      return "Esta conta foi desativada no servidor.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "E-mail ou senha incorretos.";
    case "auth/email-already-in-use":
      return "Este e-mail já possui conta cadastrada. Faça login.";
    case "auth/weak-password":
      return "A senha precisa ter pelo menos 6 caracteres.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Login com Google cancelado antes da confirmação.";
    case "auth/popup-blocked":
      return "O navegador bloqueou a janela do Google. Permita pop-ups e tente novamente.";
    case "auth/unauthorized-domain":
      return "Domínio ainda não autorizado no Firebase Authentication (Settings > Authorized domains).";
    case "auth/too-many-requests":
      return "Muitas tentativas seguidas. Aguarde alguns instantes.";
    case "auth/network-request-failed":
      return "Sem conexão com a internet no momento.";
    case "permission-denied":
      return "Acesso negado pelas regras de segurança do servidor.";
    default:
      return (err as { message?: string })?.message || "Erro inesperado ao autenticar.";
  }
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  if (!auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (user) => {
    currentUser = user;
    if (!user) currentCloudProfile = null;
    cb(user);
  });
}

export async function loginWithGoogle(): Promise<User> {
  if (!auth || !googleProvider) throw new Error("Firebase não configurado.");
  const res = await signInWithPopup(auth, googleProvider);
  currentUser = res.user;
  return res.user;
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  if (!auth) throw new Error("Firebase não configurado.");
  const res = await signInWithEmailAndPassword(auth, email.trim(), password);
  currentUser = res.user;
  return res.user;
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  if (!auth) throw new Error("Firebase não configurado.");
  const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = displayName.trim().slice(0, 60);
  if (cleanName) {
    await updateProfile(res.user, { displayName: cleanName });
  }
  try {
    await sendEmailVerification(res.user);
  } catch {
    // non-fatal
  }
  currentUser = res.user;
  return res.user;
}

export async function sendResetPassword(email: string): Promise<void> {
  if (!auth) throw new Error("Firebase não configurado.");
  await sendPasswordResetEmail(auth, email.trim());
}

export async function logoutUser(): Promise<void> {
  if (syncDebounceTimer !== null) {
    window.clearTimeout(syncDebounceTimer);
    syncDebounceTimer = null;
  }
  currentUser = null;
  currentCloudProfile = null;
  if (auth) await signOut(auth);
}

function clamp(n: number, min: number, max: number): number {
  const num = Number.isFinite(n) ? n : min;
  return Math.max(min, Math.min(max, num));
}

function safeStr(val: string | null | undefined, maxLen: number): string {
  return String(val || "").trim().slice(0, maxLen);
}

function extractTelemetryFromState(state: GameState) {
  const cidadeInicial =
    state.territorios.find((t) => t.id === state.perfil?.territorioInicialId)?.cidade ||
    state.territorios.find((t) => t.owned)?.cidade ||
    "Sapucaia do Sul";
  const caixaVivo = Math.round((Number(state.caixaVivo) || 0) * 100) / 100;
  const saldoLimpo = Math.round((Number(state.saldoLimpo) || 0) * 100) / 100;
  return {
    nomeChefe: safeStr(state.perfil?.nome || "Chefe", 60),
    nomeBanca: safeStr(state.perfil?.nomeBanca || "Banca Forte", 60),
    cidadeInicial: safeStr(cidadeInicial, 60),
    nivelCampanha: Math.round(clamp(state.nivelCampanha || 1, 1, 4)),
    dia: Math.max(1, Math.round(state.dia || 1)),
    caixaVivo,
    saldoLimpo,
    patrimonioTotal: Math.round((caixaVivo + saldoLimpo) * 100) / 100,
    pontosAtivos: Math.round(clamp(state.territorios.filter((t) => t.owned).length, 0, 50)),
    credibilidade: Math.round(clamp(state.credibilidade || 0, 0, 100) * 10) / 10,
    calor: Math.round(clamp(state.calor || 0, 0, 100) * 10) / 10,
    membroCupula: Boolean(state.membroCupula)
  };
}

function detectProvider(user: User): "google" | "password" {
  const isGoogle = (user.providerData || []).some((p) => p.providerId === "google.com");
  return isGoogle ? "google" : "password";
}

function safePhotoUrl(url: string | null | undefined): string {
  const s = safeStr(url, 600);
  if (s.startsWith("https://") || s.startsWith("http://")) return s;
  return "";
}

/**
 * Garante a existência do documento /users/{uid} em total conformidade com firestore.rules
 * e retorna o perfil atual (incluindo status de moderação e forceResetNonce).
 */
export async function ensureUserDocument(
  user: User,
  initialState: GameState
): Promise<CloudUserProfile> {
  if (!db) throw new Error("Firestore indisponível.");
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  const telemetry = extractTelemetryFromState(initialState);
  const isAdmin = isMasterAdminUser(user);

  if (!snap.exists()) {
    const email = safeStr(user.email, 160);
    const payload = {
      uid: user.uid,
      email,
      displayName: safeStr(user.displayName || email.split("@")[0] || "Jogador", 80),
      photoURL: safePhotoUrl(user.photoURL),
      provider: detectProvider(user),
      role: (isAdmin ? "admin" : "player") as UserRole,
      status: "active" as UserStatus,
      adminNote: "",
      forceResetNonce: 0,
      ...telemetry,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    await setDoc(ref, payload);
    const createdSnap = await getDoc(ref);
    const data = createdSnap.data() as CloudUserProfile;
    currentCloudProfile = data;
    return data;
  }

  const existing = snap.data() as CloudUserProfile;
  currentCloudProfile = existing;

  // Só atualiza lastLoginAt se a conta estiver ativa (ou for Master Admin)
  if (existing.status === "active" || isAdmin) {
    try {
      await updateDoc(ref, {
        displayName: safeStr(user.displayName || existing.displayName, 80),
        photoURL: safePhotoUrl(user.photoURL) || existing.photoURL || "",
        provider: detectProvider(user),
        lastLoginAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch {
      // Se bloqueado por qualquer razão, mantém perfil lido
    }
  }
  return existing;
}

/**
 * Carrega o save na nuvem do jogador (/users/{uid}/saves/current), se existir.
 */
export async function loadCloudSave(user: User): Promise<Partial<GameState> | null> {
  if (!db) return null;
  try {
    const saveRef = doc(db, "users", user.uid, "saves", "current");
    const snap = await getDoc(saveRef);
    if (!snap.exists()) return null;
    const raw = snap.data()?.saveJson;
    if (typeof raw !== "string" || !raw) return null;
    return JSON.parse(raw) as Partial<GameState>;
  } catch {
    return null;
  }
}

function serializeStateWithinLimit(state: GameState): string {
  let json = JSON.stringify(state);
  if (json.length <= 440000) return json;
  // Compacta histórico extenso de livroCaixa / extrações se necessário para respeitar o teto de 450 KB
  const slim: GameState = {
    ...state,
    livroCaixa: (state.livroCaixa || []).slice(0, 100),
    historicoExtracoes: (state.historicoExtracoes || []).slice(0, 60)
  };
  json = JSON.stringify(slim);
  return json.length <= 445000 ? json : json.slice(0, 445000);
}

/**
 * Agenda sincronização segura do progresso do jogador para o Firestore (debounce de 2.2s).
 */
export function scheduleCloudSync(state: GameState): void {
  const user = currentUser;
  if (!db || !user) return;
  if (currentCloudProfile && currentCloudProfile.status !== "active" && !isMasterAdminUser(user)) {
    return;
  }
  if (syncDebounceTimer !== null) window.clearTimeout(syncDebounceTimer);
  syncDebounceTimer = window.setTimeout(() => {
    syncDebounceTimer = null;
    void flushCloudSync(user, state);
  }, 2200);
}

export async function flushCloudSync(user: User, state: GameState): Promise<void> {
  if (!db) return;
  try {
    const telemetry = extractTelemetryFromState(state);
    const userRef = doc(db, "users", user.uid);
    await updateDoc(userRef, {
      ...telemetry,
      updatedAt: serverTimestamp()
    });

    const saveRef = doc(db, "users", user.uid, "saves", "current");
    const saveJson = serializeStateWithinLimit(state);
    await setDoc(saveRef, {
      saveJson,
      dia: telemetry.dia,
      nivelCampanha: telemetry.nivelCampanha,
      nomeBanca: telemetry.nomeBanca,
      updatedAt: serverTimestamp()
    });
  } catch {
    // Falha silenciosa em caso de offline momentâneo (save local permanece intacto)
  }
}

// ============================================================================
// OPERAÇÕES DO PAINEL MESTRE (EXCLUSIVAS PARA lotario.souza@gmail.com)
// ============================================================================

function assertMasterAdmin(): User {
  if (!currentUser || !isMasterAdminUser(currentUser)) {
    throw new Error("Acesso restrito ao Administrador Mestre.");
  }
  if (!db) throw new Error("Firestore indisponível.");
  return currentUser;
}

async function writeAdminLog(
  action: string,
  targetUid: string,
  targetEmail: string,
  details: string
): Promise<void> {
  const admin = assertMasterAdmin();
  if (!db) return;
  await addDoc(collection(db, "admin_logs"), {
    action: safeStr(action, 60),
    targetUid: safeStr(targetUid, 128),
    targetEmail: safeStr(targetEmail, 160),
    details: safeStr(details, 500),
    actorEmail: admin.email!.toLowerCase(),
    createdAt: serverTimestamp()
  });
}

export async function adminListUsers(): Promise<CloudUserProfile[]> {
  assertMasterAdmin();
  const snap = await getDocs(collection(db!, "users"));
  const list = snap.docs.map((d) => d.data() as CloudUserProfile);
  list.sort((a, b) => {
    const ta = a.lastLoginAt?.toMillis?.() || 0;
    const tb = b.lastLoginAt?.toMillis?.() || 0;
    return tb - ta;
  });
  return list;
}

export async function adminSetUserStatus(
  targetUid: string,
  targetEmail: string,
  status: UserStatus,
  adminNote: string
): Promise<void> {
  const admin = assertMasterAdmin();
  if (targetUid === admin.uid && status !== "active") {
    throw new Error("Você não pode suspender ou banir a própria conta mestre.");
  }
  const ref = doc(db!, "users", targetUid);
  await updateDoc(ref, {
    status,
    adminNote: safeStr(adminNote, 500),
    updatedAt: serverTimestamp()
  });
  await writeAdminLog(
    `status_${status}`,
    targetUid,
    targetEmail,
    `Status alterado para ${status.toUpperCase()}${adminNote ? ` — Motivo: ${adminNote}` : ""}`
  );
}

export async function adminResetUserCampaign(
  targetUid: string,
  targetEmail: string,
  currentNonce: number
): Promise<void> {
  assertMasterAdmin();
  try {
    await deleteDoc(doc(db!, "users", targetUid, "saves", "current"));
  } catch {
    // Pode não existir save na nuvem ainda
  }
  const ref = doc(db!, "users", targetUid);
  await updateDoc(ref, {
    forceResetNonce: Math.max(0, Math.round(currentNonce || 0)) + 1,
    dia: 1,
    nivelCampanha: 1,
    caixaVivo: 4500,
    saldoLimpo: 0,
    patrimonioTotal: 4500,
    pontosAtivos: 1,
    membroCupula: false,
    updatedAt: serverTimestamp()
  });
  await writeAdminLog(
    "reset_campaign",
    targetUid,
    targetEmail,
    "Campanha resetada remotamente pelo Administrador Mestre."
  );
}

export async function adminDeleteUserRecord(
  targetUid: string,
  targetEmail: string
): Promise<void> {
  const admin = assertMasterAdmin();
  if (targetUid === admin.uid) {
    throw new Error("Você não pode excluir o registro da própria conta mestre.");
  }
  try {
    await deleteDoc(doc(db!, "users", targetUid, "saves", "current"));
  } catch {
    // ignore if absent
  }
  await deleteDoc(doc(db!, "users", targetUid));
  await writeAdminLog(
    "delete_user_doc",
    targetUid,
    targetEmail,
    "Registro e save na nuvem removidos pelo Administrador Mestre."
  );
}

export async function adminListAuditLogs(): Promise<AdminAuditLog[]> {
  assertMasterAdmin();
  const q = query(collection(db!, "admin_logs"), orderBy("createdAt", "desc"), limit(40));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<AdminAuditLog, "id">)
  }));
}
