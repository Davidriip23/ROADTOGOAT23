// useRTGStorage.js — Sistema de Persistencia Robusto con Versión de Esquema e Import/Export JSON
import { getTodayKey, getScopedKey } from './useLocalStorage.js';
export { getScopedKey };

const SCHEMA_VERSION = '2.0.0';

/**
 * Módulo IndexedDB para almacenar datos pesados (Imágenes del Vision Board)
 */
const DB_NAME = 'rtg_db';
const DB_VERSION = 1;
const STORE_NAME = 'vision_board';

export function openRTGDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
}

export async function saveVisionBoardImage(id, base64Data) {
  try {
    const db = await openRTGDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put({ id, data: base64Data });
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error("Error saving image to IndexedDB:", err);
    return false;
  }
}

export async function getVisionBoardImage(id) {
  try {
    const db = await openRTGDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result ? req.result.data : null);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error("Error reading image from IndexedDB:", err);
    return null;
  }
}

export async function deleteVisionBoardImage(id) {
  try {
    const db = await openRTGDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error("Error deleting image from IndexedDB:", err);
    return false;
  }
}

export async function getAllVisionBoardImages() {
  try {
    const db = await openRTGDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error("Error reading all images from IndexedDB:", err);
    return [];
  }
}

// ponytail: getScopedKey imported from useLocalStorage.js (single source of truth)

/**
 * Obtener un ítem de localStorage de forma segura con fallback y parseo
 */
export function getStorageItem(key, defaultValue) {
  try {
    const scopedKey = getScopedKey(key);
    const item = window.localStorage.getItem(scopedKey);
    if (item === null || item === "undefined" || item === "null") {
      return defaultValue;
    }
    const parsed = JSON.parse(item);
    return parsed !== null && parsed !== undefined ? parsed : defaultValue;
  } catch (e) {
    console.warn(`Error leyendo localStorage para clave: ${key}`, e);
    return defaultValue;
  }
}

/**
 * Guardar un ítem en localStorage de forma segura
 */
export function setStorageItem(key, value) {
  try {
    const scopedKey = getScopedKey(key);
    window.localStorage.setItem(scopedKey, JSON.stringify(value));
  } catch (e) {
    console.error(`Error guardando en localStorage para clave: ${key}`, e);
  }
}

/**
 * Eliminar un ítem de localStorage de forma segura
 */
export function removeStorageItem(key) {
  try {
    const scopedKey = getScopedKey(key);
    window.localStorage.removeItem(scopedKey);
  } catch (e) {
    console.error(`Error eliminando de localStorage para clave: ${key}`, e);
  }
}

/**
 * Exportar todo el estado de localStorage y IndexedDB a un archivo JSON de respaldo
 */
export async function exportRTGBackup() {
  try {
    const backup = {};
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('rtg_')) {
        backup[k] = window.localStorage.getItem(k);
      }
    }
    
    backup['rtg_schema_version'] = JSON.stringify(SCHEMA_VERSION);
    
    // Incluir imágenes de IndexedDB en el backup
    const dbImages = await getAllVisionBoardImages();
    backup['_indexeddb_vision_board'] = JSON.stringify(dbImages);
    
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backup, null, 2));
    const downloadAnchor = document.createElement('a');
    const date = new Date().toISOString().split('T')[0];
    
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `rtg-backup-${date}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    return true;
  } catch (e) {
    console.error("Fallo al exportar copia de seguridad:", e);
    return false;
  }
}

/**
 * Importar todo el estado de localStorage y IndexedDB desde un archivo JSON de respaldo
 */
export async function importRTGBackup(jsonString) {
  try {
    const backup = JSON.parse(jsonString);
    if (!backup || typeof backup !== 'object') {
      throw new Error("Formato de backup inválido.");
    }
    
    // Restaurar llaves válidas en localStorage
    Object.keys(backup).forEach(k => {
      if (k.startsWith('rtg_')) {
        window.localStorage.setItem(k, backup[k]);
      }
    });
    
    window.localStorage.setItem('rtg_schema_version', JSON.stringify(SCHEMA_VERSION));
    
    // Restaurar imágenes de IndexedDB si existen en el backup
    if (backup['_indexeddb_vision_board']) {
      try {
        const dbImages = JSON.parse(backup['_indexeddb_vision_board']);
        if (Array.isArray(dbImages)) {
          const db = await openRTGDB();
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          store.clear();
          for (const img of dbImages) {
            if (img.id && img.data) {
              store.put(img);
            }
          }
        }
      } catch (dbErr) {
        console.error("Error restaurando IndexedDB en importación:", dbErr);
      }
    }
    
    return true;
  } catch (e) {
    console.error("Fallo al importar copia de seguridad:", e);
    alert((localStorage.getItem('rtg_lang') || '').startsWith('en') ? "Failed to import backup. Ensure it is a valid RTG backup file." : "Fallo al importar copia de seguridad. Asegúrate de usar un archivo .json de RTG válido.");
    return false;
  }
}

/**
 * Inicializar versión del esquema de la app y realizar migraciones
 */
export async function initSchemaVersion() {
  const currentVersion = getStorageItem('rtg_schema_version', '1.0.0');
  if (currentVersion !== SCHEMA_VERSION) {
    if (currentVersion === '1.0.0') {
      // Migración 1.0.0 -> 2.0.0: Mover imágenes del Vision Board a IndexedDB
      try {
        const localImages = getStorageItem('rtg_vision_board_images', []);
        if (Array.isArray(localImages) && localImages.length > 0) {
          const db = await openRTGDB();
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          
          const cleanMetaList = [];
          for (const img of localImages) {
            if (img.id && img.data) {
              // Guardar la data pesada en IndexedDB
              store.put({ id: img.id, data: img.data });
              // Guardar sólo metadatos en localStorage
              cleanMetaList.push({
                id: img.id,
                decreto: img.decreto || null,
                sizeKB: img.sizeKB || Math.round((img.data.length * 3) / 4 / 1024)
              });
            }
          }
          // Actualizar localStorage con la lista de metadatos
          setStorageItem('rtg_vision_board_images', cleanMetaList);
        }
      } catch (err) {
        console.error("Error en migración de Vision Board a IndexedDB:", err);
      }
    }
    setStorageItem('rtg_schema_version', SCHEMA_VERSION);
  }
}
