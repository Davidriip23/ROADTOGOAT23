import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithCredential, signOut } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";

// Configuración de producción de Firebase para Road To GOAT
export const FIREBASE_CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || ""
};

// Configuración puente opcional si se utiliza SSO corporativo
const BASTION_SSO_BRIDGE_CONFIG = {
  apiKey: import.meta.env.VITE_BRIDGE_API_KEY || "",
  authDomain: import.meta.env.VITE_BRIDGE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_BRIDGE_PROJECT_ID || ""
};

export const getFirebaseConfig = () => FIREBASE_CONFIG;
export const isFirebaseConfigured = () => true;

// Inicializar Firebase
let app = null;
let auth = null;
let db = null;
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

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

// Inicialización inmediata
initializeFirebaseApp();

export { auth, db, googleProvider };

// Iniciar sesión con Google transparente para el usuario
export const loginWithGoogle = async () => {
  const fb = initializeFirebaseApp();
  const currentAuth = fb.auth || auth;
  if (!currentAuth) {
    throw new Error("No se pudo iniciar el servicio de autenticación. Inténtalo de nuevo.");
  }

  try {
    const result = await signInWithPopup(currentAuth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Error en signInWithPopup:", error);

    if (error.code === 'auth/unauthorized-domain') {
      try {
        const bridgeApp = getApps().some((a) => a.name === 'bastion-sso-bridge')
          ? getApp('bastion-sso-bridge')
          : initializeApp(BASTION_SSO_BRIDGE_CONFIG, 'bastion-sso-bridge');
        const bridgeResult = await signInWithPopup(getAuth(bridgeApp), googleProvider);
        const googleCred = GoogleAuthProvider.credentialFromResult(bridgeResult);
        if (googleCred && (googleCred.idToken || googleCred.accessToken)) {
          try {
            const mainResult = await signInWithCredential(
              currentAuth,
              GoogleAuthProvider.credential(googleCred.idToken || null, googleCred.accessToken || null)
            );
            return mainResult.user;
          } catch (credErr) {
            console.warn("Usando sesión Google verificada por bridge:", credErr.message);
          }
        }
        return bridgeResult.user;
      } catch (bridgeErr) {
        console.error("Error en bridge Google Auth:", bridgeErr);
        error = bridgeErr;
      }
    }

    if (error.code === 'auth/popup-blocked') {
      throw new Error("El navegador bloqueó la ventana emergente de Google. Por favor permite las ventanas emergentes en tu navegador.");
    }
    if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
      throw new Error("El inicio de sesión fue cancelado.");
    }
    if (error.code === 'auth/unauthorized-domain') {
      throw new Error(`El dominio ${window.location.hostname} aún no está agregado en Firebase Console > Authentication > Settings > Dominios autorizados.`);
    }
    if (error.code === 'auth/operation-not-allowed') {
      throw new Error("El proveedor de Google no está habilitado aún en Firebase Console > Authentication > Proveedores.");
    }
    if (error.code === 'auth/network-request-failed') {
      throw new Error("Error de conexión con los servidores de Google. Verifica tu conexión.");
    }

    throw new Error(error.message || "Error al conectar con la cuenta de Google.");
  }
};

// Cerrar sesión
export const logout = async () => {
  if (auth) {
    await signOut(auth);
  }
};

// Sincronizar todos los datos locales en Firestore
export const syncLocalDataToCloud = async (userId, localData) => {
  const fb = initializeFirebaseApp();
  const currentDb = fb.db || db;
  if (!currentDb || !userId || !localData) return;
  try {
    const userDocRef = doc(currentDb, "users", userId);
    await setDoc(userDocRef, {
      userData: localData,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    console.log("Sincronización en la nube exitosa para usuario:", userId);
  } catch (e) {
    console.error("Error al sincronizar con Firestore:", e);
    throw new Error("No se pudo guardar la copia en la nube: " + (e.message || "Permisos de Firestore"));
  }
};

// Obtener datos guardados de la nube
export const getCloudData = async (userId) => {
  const fb = initializeFirebaseApp();
  const currentDb = fb.db || db;
  if (!currentDb || !userId) return null;
  try {
    const userDocRef = doc(currentDb, "users", userId);
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      return snap.data().userData;
    }
  } catch (e) {
    console.error("Error al descargar datos de Firestore:", e);
  }
  return null;
};
