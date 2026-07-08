import type { ChatMessage, TurnPhase } from "../types/game";

export function isChatMessageVisible(
  msg: ChatMessage,
  opts: {
    phase: TurnPhase;
    gameStarted: boolean;
    isDrawer: boolean;
    hasGuessed: boolean;
  }
): boolean {
  if (!opts.gameStarted || opts.phase !== "DRAWING") return true;
  if (msg.type === "system") return true;
  if (opts.isDrawer || opts.hasGuessed) return true;
  return msg.senderRole === "unguessed";
}
