import { create } from "zustand";

interface UIState {
  connected: boolean;
  connecting: boolean;
  error: string | null;
  showRejoinModal: boolean;
  showLeaveConfirm: boolean;
  pendingSession: { roomId: string; name: string; password: string } | null;
  setConnected: (v: boolean) => void;
  setConnecting: (v: boolean) => void;
  setError: (error: string | null) => void;
  setShowRejoinModal: (v: boolean, session?: { roomId: string; name: string; password: string }) => void;
  setShowLeaveConfirm: (v: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  connected: false,
  connecting: true,
  error: null,
  showRejoinModal: false,
  showLeaveConfirm: false,
  pendingSession: null,
  setConnected: (connected) => set({ connected }),
  setConnecting: (connecting) => set({ connecting }),
  setError: (error) => set({ error }),
  setShowRejoinModal: (showRejoinModal, session) =>
    set({ showRejoinModal, pendingSession: session ?? null }),
  setShowLeaveConfirm: (showLeaveConfirm) => set({ showLeaveConfirm }),
}));
