import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/integrations/firebase/client";
import { redirectAfterLogout } from "@/lib/auth-redirect";
import { isAdminEmail, useAuthStore } from "@/lib/auth-store";
import { scrubAuthBrowserStorage } from "@/lib/clear-legacy-storage";
import {
  resolveOAuthProviderFromUser,
  signOutFirebase,
} from "@/lib/oauth";

/**
 * Sincroniza Firebase Auth → store en memoria.
 * Rechaza de inmediato sesiones admin vía OAuth (deben usar password).
 */
export function useFirebaseAuthSync() {
  const setFirebaseSession = useAuthStore((state) => state.setFirebaseSession);
  const clearFirebaseSession = useAuthStore(
    (state) => state.clearFirebaseSession,
  );

  useEffect(
    () =>
      onAuthStateChanged(auth, (user) => {
        void (async () => {
          if (!user?.email) {
            clearFirebaseSession();
            return;
          }

          const provider = resolveOAuthProviderFromUser(user);

          // Admin nunca puede permanecer autenticado con Google/GitHub.
          if (isAdminEmail(user.email) && provider !== null) {
            await signOutFirebase();
            clearFirebaseSession();
            scrubAuthBrowserStorage();
            return;
          }

          if (isAdminEmail(user.email)) {
            try {
              const token = await user.getIdTokenResult();
              if (token.signInProvider !== "password") {
                await signOutFirebase();
                clearFirebaseSession();
                scrubAuthBrowserStorage();
                return;
              }
            } catch {
              await signOutFirebase();
              clearFirebaseSession();
              scrubAuthBrowserStorage();
              return;
            }
          }

          setFirebaseSession(user.email, provider);
        })();
      }),
    [clearFirebaseSession, setFirebaseSession],
  );
}

export async function logoutWithFirebase(): Promise<void> {
  try {
    await signOutFirebase();
  } finally {
    useAuthStore.getState().logout();
    scrubAuthBrowserStorage();
    redirectAfterLogout();
  }
}
