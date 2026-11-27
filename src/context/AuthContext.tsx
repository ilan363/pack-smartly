import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { OAuthProviderId } from "@/lib/oauth";
import { isAdminEmail } from "@/lib/auth-store";

interface AuthContextType {
  email: string | null;
  isAdmin: boolean;
  oauthProvider: OAuthProviderId | null;
  isAuthenticated: boolean;
  setSession: (email: string, provider: OAuthProviderId | null) => void;
  clearSession: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [oauthProvider, setOauthProvider] = useState<OAuthProviderId | null>(
    null,
  );

  const setSession = useCallback(
    (nextEmail: string, provider: OAuthProviderId | null) => {
      const normalizedEmail = normalizeEmail(nextEmail);
      setEmail(normalizedEmail);
      setIsAdmin(isAdminEmail(normalizedEmail) && provider === null);
      setOauthProvider(provider);
    },
    [],
  );

  const clearSession = useCallback(() => {
    setEmail(null);
    setIsAdmin(false);
    setOauthProvider(null);
  }, []);

  const logout = useCallback(() => {
    setEmail(null);
    setIsAdmin(false);
    setOauthProvider(null);
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      email,
      isAdmin,
      oauthProvider,
      isAuthenticated: Boolean(email),
      setSession,
      clearSession,
      logout,
    }),
    [email, isAdmin, oauthProvider, setSession, clearSession, logout],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}
