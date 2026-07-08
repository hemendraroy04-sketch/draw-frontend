import type { TurnPhase } from "../types/game";

/** Pink name tags for drawer and guessers during the draw phase only. */
export function isTurnNameHighlight(
  phase: TurnPhase,
  playerId: string,
  drawerId: string | null,
  guessedPlayerIds: string[]
): boolean {
  if (phase !== "DRAWING") return false;
  return playerId === drawerId || guessedPlayerIds.includes(playerId);
}
