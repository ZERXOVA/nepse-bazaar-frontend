import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Tokens } from "@/types";

interface AuthState {
  access: string | null;
  refresh: string | null;
  ready: boolean;
  setTokens: (tokens: Tokens) => void;
  clear: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      access: null,
      refresh: null,
      ready: false,
      setTokens: ({ access, refresh }) => set({ access, refresh }),
      clear: () => set({ access: null, refresh: null }),
    }),
    {
      name: "nepse-auth",
      skipHydration: true,
      partialize: ({ access, refresh }) => ({ access, refresh }),
      onRehydrateStorage: () => () => queueMicrotask(() => useAuth.setState({ ready: true })),
    },
  ),
);
