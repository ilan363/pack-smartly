/**
 * Full document navigation after auth.
 * Avoids Dialog/router teardown races that leave the error boundary up until a manual refresh.
 * Firebase session persists across the reload via IndexedDB.
 */
export function redirectAfterAuth(path: "/dashboard" | "/admin"): void {
  if (typeof window === "undefined") return;
  window.location.assign(path);
}

/** Vuelve a la landing tras cerrar sesión. */
export function redirectAfterLogout(): void {
  if (typeof window === "undefined") return;
  if (window.location.pathname === "/") return;
  window.location.assign("/");
}
