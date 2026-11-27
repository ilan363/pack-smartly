import { create } from "zustand";
import type { OAuthProviderId } from "@/lib/oauth";

/** Email de admin desde entorno — nunca hardcodear en el repo. */
export const ADMIN_EMAIL = String(import.meta.env.VITE_ADMIN_EMAIL ?? "")
  .trim()
  .toLowerCase();

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!ADMIN_EMAIL || !email) return false;
  return email.trim().toLowerCase() === ADMIN_EMAIL;
}

type AuthState = {
  email: string | null;
  isAdmin: boolean;
  oauthProvider: OAuthProviderId | null;
  setFirebaseSession: (email: string, provider: OAuthProviderId | null) => void;
  clearFirebaseSession: () => void;
  logout: () => void;
  resetSession: () => void;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export const useAuthStore = create<AuthState>((set) => ({
  email: null,
  isAdmin: false,
  oauthProvider: null,
  setFirebaseSession: (email, provider) => {
    const normalizedEmail = normalizeEmail(email);
    // Admin solo con email/password (provider null). Alineado con firestore.rules.
    set({
      email: normalizedEmail,
      isAdmin: isAdminEmail(normalizedEmail) && provider === null,
      oauthProvider: provider,
    });
  },
  clearFirebaseSession: () =>
    set({ email: null, isAdmin: false, oauthProvider: null }),
  logout: () => set({ email: null, isAdmin: false, oauthProvider: null }),
  resetSession: () => set({ email: null, isAdmin: false, oauthProvider: null }),
}));
