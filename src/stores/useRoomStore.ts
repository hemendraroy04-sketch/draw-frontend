import { create } from "zustand";
import type { PublicPlayer, TurnPhase } from "../types/game";

interface RoomState {
  roomId: string | null;
  holderId: string | null;
  players: PublicPlayer[];
  phase: TurnPhase;
  gameStarted: boolean;
  setRoomId: (roomId: string) => void;
  setHolderId: (holderId: string | null) => void;
  setPlayers: (players: PublicPlayer[]) => void;
  setPhase: (phase: TurnPhase) => void;
  setGameStarted: (started: boolean) => void;
  reset: () => void;
}

export const useRoomStore = create<RoomState>((set) => ({
  roomId: null,
  holderId: null,
  players: [],
  phase: "WAITING",
  gameStarted: false,
  setRoomId: (roomId) => set({ roomId }),
  setHolderId: (holderId) => set({ holderId }),
  setPlayers: (players) => set({ players }),
  setPhase: (phase) => set({ phase }),
  setGameStarted: (gameStarted) => set({ gameStarted }),
  reset: () =>
    set({
      roomId: null,
      holderId: null,
      players: [],
      phase: "WAITING",
      gameStarted: false,
    }),
}));
