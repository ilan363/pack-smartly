const LEGACY_STORAGE_KEYS = [
  "travel-wolf-auth",
  "travel-wolf-chat",
  "travel-wolf-suitcases",
  "travel-wolf-checklists",
  "pack-smartly-auth",
];

/** Claves que nunca deben persistir credenciales / sesión de usuario. */
const AUTH_SENSITIVE_KEY_PATTERN =
  /(?:^|[-_:])(auth|password|passwd|credential|idtoken|refresh.?token|access.?token|session|firebase:authUser)(?:$|[-_:.])/i;

/** Copia datos de claves viejas a las actuales si aún no existen. */
export function migrateLegacyAppStorage() {
  if (typeof window === "undefined") return;

  const migrations: Record<string, string> = {
    "travel-wolf-suitcases": "pack-smartly-suitcases",
    "travel-wolf-checklists": "pack-smartly-checklists",
    "travel-wolf-chat": "pack-smartly-chat",
  };

  for (const [legacyKey, currentKey] of Object.entries(migrations)) {
    if (localStorage.getItem(currentKey)) continue;
    const legacyValue = localStorage.getItem(legacyKey);
    if (legacyValue) localStorage.setItem(currentKey, legacyValue);
  }
}

/** Borra datos viejos de localStorage de versiones anteriores con persistencia. */
export function clearLegacyAppStorage() {
  if (typeof window === "undefined") return;
  migrateLegacyAppStorage();
  for (const key of LEGACY_STORAGE_KEYS) {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  }
  scrubAuthBrowserStorage();
}

function collectMatchingKeys(storage: Storage): string[] {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key) continue;
    if (LEGACY_STORAGE_KEYS.includes(key) || AUTH_SENSITIVE_KEY_PATTERN.test(key)) {
      keys.push(key);
    }
  }
  return keys;
}

/**
 * Elimina de localStorage/sessionStorage cualquier rastro de auth/credenciales.
 * La sesión real de Firebase vive en IndexedDB y se limpia con signOut().
 */
export function scrubAuthBrowserStorage() {
  if (typeof window === "undefined") return;

  for (const storage of [localStorage, sessionStorage]) {
    for (const key of collectMatchingKeys(storage)) {
      storage.removeItem(key);
    }
  }
}
