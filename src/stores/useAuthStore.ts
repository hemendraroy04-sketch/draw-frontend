import { create } from "zustand";

interface AuthState {
  name: string;
  password: string;
  playerId: string | null;
  setAuth: (name: string, password: string) => void;
  setPlayerId: (id: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  name: "",
  password: "",
  playerId: null,
  setAuth: (name, password) => set({ name, password }),
  setPlayerId: (playerId) => set({ playerId }),
  clearAuth: () => set({ name: "", password: "", playerId: null }),
}));
