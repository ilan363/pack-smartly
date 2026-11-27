import type { User } from "firebase/auth";
import { isAdminEmail, useAuthStore } from "@/lib/auth-store";
import { scrubAuthBrowserStorage } from "@/lib/clear-legacy-storage";
import {
  resolveOAuthProviderFromUser,
  signOutFirebase,
  type OAuthProviderId,
} from "@/lib/oauth";
import { syncUserToRegistry } from "@/lib/user-registry";

export type FinalizeOAuthResult =
  | {
      ok: true;
      email: string;
      provider: OAuthProviderId | null;
      synced: boolean;
    }
  | { ok: false; reason: "missing_email" | "admin_oauth" };

/** Completa sesión OAuth: valida admin, sincroniza Firestore y actualiza el store. */
export async function finalizeOAuthLogin(
  user: User,
): Promise<FinalizeOAuthResult> {
  if (!user.email) {
    await signOutFirebase();
    scrubAuthBrowserStorage();
    return { ok: false, reason: "missing_email" };
  }

  // Admin solo por email/password — nunca OAuth (Google/GitHub).
  if (isAdminEmail(user.email)) {
    await signOutFirebase();
    useAuthStore.getState().clearFirebaseSession();
    scrubAuthBrowserStorage();
    return { ok: false, reason: "admin_oauth" };
  }

  const provider = resolveOAuthProviderFromUser(user);
  const synced = await syncUserToRegistry(user, provider ?? "email");
  useAuthStore.getState().setFirebaseSession(user.email, provider);

  return {
    ok: true,
    email: user.email,
    provider,
    synced,
  };
}
