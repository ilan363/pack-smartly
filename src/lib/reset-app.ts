import { logoutWithFirebase } from "@/hooks/use-firebase-auth-sync";
import { useAuthStore } from "@/lib/auth-store";
import { useChatStore } from "@/lib/chat-store";
import { useChecklistsStore } from "@/lib/checklists-store";
import { clearAllSavedLists } from "@/lib/saved-lists";
import { useSuitcasesStore } from "@/lib/suitcases-store";

/** Reinicia valijas, listas, chat, sesión Firebase y valijas guardadas. */
export function resetAppState() {
  useSuitcasesStore.getState().reset();
  useChecklistsStore.getState().reset();
  useChatStore.getState().reset();
  clearAllSavedLists();

  void logoutWithFirebase().catch(() => {
    useAuthStore.getState().resetSession();
  });
}
