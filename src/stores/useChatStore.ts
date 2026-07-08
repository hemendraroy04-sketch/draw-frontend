import { create } from "zustand";
import type { ChatMessage } from "../types/game";

interface ChatState {
  messages: ChatMessage[];
  addMessage: (msg: Omit<ChatMessage, "id" | "ts">) => void;
  clearMessages: () => void;
}

let msgCounter = 0;

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  addMessage: (msg) =>
    set((s) => ({
      messages: [
        ...s.messages,
        { ...msg, id: `msg-${++msgCounter}`, ts: Date.now() },
      ],
    })),
  clearMessages: () => set({ messages: [] }),
}));
