import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
} from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";

// Configuración oficial de producción de Firebase para Road To GOAT (rtg23-de695)
export const FIREBASE_CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCx0hHMEouZ8dO_VHRGFICqxdUWiACjxQk",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "rtg23-de695.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "rtg23-de695",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "rtg23-de695.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "313645190755",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:313645190755:web:630d07f5b9965b0e86b256",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-RRBEEFEKDJ",
};

export const getFirebaseConfig = () => FIREBASE_CONFIG;
export const isFirebaseConfigured = () => true;

let app = null;
let auth = null;
let db = null;
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export function initializeFirebaseApp() {
  try {
    if (getApps().length > 0) {
      app = getApp();
    } else {
      app = initializeApp(FIREBASE_CONFIG);
    }
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (error) {
    console.warn("Inicialización de Firebase:", error.message);
  }
  return { app, auth, db };
}

initializeFirebaseApp();

export { auth, db, googleProvider };

/** Recolecta todas las llaves rtg_* activas en localStorage para respaldar en la nube. */
export function collectLocalRTGData() {
  const dataToSync = {};
  if (typeof window === "undefined") return dataToSync;
  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i);
    if (key && key.startsWith("rtg_") && key !== "rtg_cloud_permission_blocked") {
      const val = window.localStorage.getItem(key);
      if (val !== null) dataToSync[key] = val;
    }
  }
  return dataToSync;
}

/** Restaura un diccionario rtg_* descargado de Firestore en localStorage. */
export function applyCloudDataToLocal(cloudData, user) {
  if (!cloudData || typeof cloudData !== "object") return 0;
  let count = 0;
  for (const key of Object.keys(cloudData)) {
    if (key.startsWith("rtg_") && typeof cloudData[key] === "string") {
      window.localStorage.setItem(key, cloudData[key]);
      count++;
    }
  }
  if (count > 0) {
    window.localStorage.setItem("rtg_onboarding_done", "1");
    window.localStorage.setItem("rtg_splash_done", "1");
  }
  if (user?.uid) {
    window.localStorage.setItem("rtg_active_user_uid", user.uid);
  }
  return count;
}

function mapAuthError(error) {
  const code = error?.code || "";
  if (code === "auth/popup-blocked") {
    return "El navegador bloqueó la ventana emergente. Habilita popups o usa Correo y Contraseña.";
  }
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return "Inicio de sesión cancelado.";
  }
  if (code === "auth/unauthorized-domain") {
    return `El dominio ${window.location.hostname} debe estar autorizado en Firebase Console > Authentication > Settings > Dominios autorizados.`;
  }
  if (code === "auth/operation-not-allowed") {
    return "Este método de acceso aún no está habilitado en Firebase Authentication > Sign-in method.";
  }
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "Correo o contraseña incorrectos.";
  }
  if (code === "auth/email-already-in-use") {
    return "Este correo ya tiene cuenta registrada. Pulsa 'Iniciar Sesión'.";
  }
  if (code === "auth/weak-password") {
    return "La contraseña debe tener al menos 6 caracteres.";
  }
  if (code === "auth/invalid-email") {
    return "Ingresa un correo electrónico válido.";
  }
  if (code === "auth/network-request-failed") {
    return "Error de red al conectar con Firebase. Verifica tu conexión.";
  }
  return error?.message || "No se pudo completar la autenticación.";
}

/** Iniciar sesión con Google (Popup con fallback automático a Redirect en móviles/PWA). */
export const loginWithGoogle = async () => {
  const fb = initializeFirebaseApp();
  const currentAuth = fb.auth || auth;
  if (!currentAuth) {
    throw new Error("Servicio de autenticación no disponible.");
  }

  try {
    const result = await signInWithPopup(currentAuth, googleProvider);
    return result.user;
  } catch (error) {
    if (error?.code === "auth/popup-blocked") {
      await signInWithRedirect(currentAuth, googleProvider);
      return null;
    }
    throw new Error(mapAuthError(error));
  }
};

/** Captura retorno de signInWithRedirect si ocurrió en móvil/Safari. */
export const resolveRedirectLogin = async () => {
  const fb = initializeFirebaseApp();
  const currentAuth = fb.auth || auth;
  if (!currentAuth) return null;
  try {
    const res = await getRedirectResult(currentAuth);
    return res?.user || null;
  } catch {
    return null;
  }
};

/** Iniciar sesión con Correo + Contraseña */
export const loginWithEmail = async (email, password) => {
  const fb = initializeFirebaseApp();
  const currentAuth = fb.auth || auth;
  if (!currentAuth) throw new Error("Servicio de autenticación no disponible.");
  try {
    const res = await signInWithEmailAndPassword(currentAuth, email.trim(), password);
    return res.user;
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
};

/** Crear cuenta con Correo + Contraseña */
export const registerWithEmail = async (email, password, displayName = "") => {
  const fb = initializeFirebaseApp();
  const currentAuth = fb.auth || auth;
  if (!currentAuth) throw new Error("Servicio de autenticación no disponible.");
  try {
    const res = await createUserWithEmailAndPassword(currentAuth, email.trim(), password);
    if (displayName && res.user) {
      await updateProfile(res.user, { displayName: displayName.trim() }).catch(() => {});
    }
    return res.user;
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
};

/** Recuperar contraseña por correo */
export const resetPasswordByEmail = async (email) => {
  const fb = initializeFirebaseApp();
  const currentAuth = fb.auth || auth;
  if (!currentAuth) throw new Error("Servicio de autenticación no disponible.");
  try {
    await sendPasswordResetEmail(currentAuth, email.trim());
    return true;
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
};

/** Cerrar sesión limpia */
export const logout = async () => {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem("rtg_active_user_uid");
    window.localStorage.removeItem("rtg_cloud_permission_blocked");
  }
  if (auth) {
    await signOut(auth);
  }
};

/**
 * Sincronizar datos locales en Firestore (/users/{userId}).
 * Si `silent = true` (auto-sync en segundo plano), nunca lanza `alert()` ni rompe la UI.
 */
export const syncLocalDataToCloud = async (userId, localData, options = {}) => {
  const { silent = false } = options;
  const fb = initializeFirebaseApp();
  const currentDb = fb.db || db;
  const currentUser = (fb.auth || auth)?.currentUser;
  if (!currentDb || !userId || !localData) return false;

  try {
    const userDocRef = doc(currentDb, "users", userId);
    const payload = {
      userData: localData,
      updatedAt: new Date().toISOString(),
      schemaVersion: "2.0.0",
    };
    if (currentUser?.email) payload.email = currentUser.email;
    if (currentUser?.displayName) payload.displayName = currentUser.displayName;

    await setDoc(userDocRef, payload, { merge: true });
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("rtg_cloud_permission_blocked");
      const dateStr = new Date().toLocaleString("es-CO");
      window.localStorage.setItem("rtg_last_sync_firebase", dateStr);
      window.dispatchEvent(new CustomEvent("rtg:cloud-sync-status", { detail: { ok: true, at: dateStr } }));
    }
    return true;
  } catch (e) {
    const isPerm =
      e?.code === "permission-denied" ||
      String(e?.message || "").toLowerCase().includes("missing or insufficient permissions");
    if (typeof window !== "undefined" && isPerm) {
      window.localStorage.setItem("rtg_cloud_permission_blocked", "1");
      window.dispatchEvent(
        new CustomEvent("rtg:cloud-sync-status", {
          detail: { ok: false, code: "permission-denied", error: e?.message },
        })
      );
    }
    if (silent) {
      console.warn("Auto-sync en segundo plano pospuesto:", e?.code || e?.message);
      return false;
    }
    if (isPerm) {
      throw new Error(
        "Falta publicar las reglas de seguridad de Firestore en Firebase (rtg23-de695 → Firestore Database → Reglas). Tus datos siguen 100% guardados en este dispositivo."
      );
    }
    throw new Error("No se pudo guardar la copia en la nube: " + (e?.message || "Error de red"));
  }
};

/** Obtener datos guardados de la nube (/users/{userId}) */
export const getCloudData = async (userId) => {
  const fb = initializeFirebaseApp();
  const currentDb = fb.db || db;
  if (!currentDb || !userId) return null;
  try {
    const userDocRef = doc(currentDb, "users", userId);
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      return snap.data()?.userData || null;
    }
  } catch (e) {
    console.warn("Lectura inicial de Firestore omitida:", e?.code || e?.message);
  }
  return null;
};
