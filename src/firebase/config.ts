import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

/**
 * Conta única com acesso exclusivo ao Painel Mestre (validada também no servidor em firestore.rules).
 */
export const MASTER_ADMIN_EMAIL = "lotario.souza@gmail.com";

// Nota: As chaves do Firebase Web SDK são identificadores públicos do app cliente.
// A segurança real dos dados e do Painel Mestre é garantida no servidor por firestore.rules e domínios autorizados.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBbgDvPmfTinrcrvWUZvC4idkED6kyRCU0",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "banca-forte-rmpa-rs.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "banca-forte-rmpa-rs",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "banca-forte-rmpa-rs.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "351043339919",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:351043339919:web:194b9597419642e48612fa"
};

export const firebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let googleProvider: GoogleAuthProvider | null = null;

if (firebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: "select_account" });
}

export { app, auth, db, googleProvider };
