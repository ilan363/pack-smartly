import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface AppContextType {
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSetIsLoading = useCallback((loading: boolean) => {
    setIsLoading(loading);
  }, []);

  const handleSetMobileMenuOpen = useCallback((open: boolean) => {
    setMobileMenuOpen(open);
  }, []);

  const value = useMemo<AppContextType>(
    () => ({
      isLoading,
      setIsLoading: handleSetIsLoading,
      mobileMenuOpen,
      setMobileMenuOpen: handleSetMobileMenuOpen,
    }),
    [isLoading, handleSetIsLoading, mobileMenuOpen, handleSetMobileMenuOpen],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
