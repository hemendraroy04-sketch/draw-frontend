export type TurnPhase = "WAITING" | "CHOOSING" | "DRAWING" | "RESULT";

export interface Stroke {
  id: string;
  color: string;
  size: number;
  points: { x: number; y: number }[];
}

export interface FillAction {
  id: string;
  type: "fill";
  color: string;
  x: number;
  y: number;
}

export type CanvasItem = Stroke | FillAction;

export function isStroke(item: CanvasItem): item is Stroke {
  return "points" in item;
}

export function isFillAction(item: CanvasItem): item is FillAction {
  return "type" in item && item.type === "fill";
}

export interface PublicPlayer {
  id: string;
  name: string;
  score: number;
  connected: boolean;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
}

export interface TurnScore {
  player?: string;
  playerId?: string;
  points: number;
}

export type ChatSenderRole = "drawer" | "guessed" | "unguessed";

export interface ChatMessage {
  id: string;
  type: "chat" | "system";
  from?: string;
  message: string;
  sticker?: string;
  senderRole?: ChatSenderRole;
  ts: number;
}

export interface DrawSession {
  roomId: string;
  name: string;
  password: string;
}

export interface GameStatePayload {
  started: boolean;
  phase: TurnPhase;
  round: number;
  drawerId: string | null;
  guessedPlayers: string[];
  chooseEndsAt?: number;
  drawEndsAt?: number;
  resultEndsAt?: number;
}
