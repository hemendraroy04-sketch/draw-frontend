import type { CanvasItem, GameStatePayload, LeaderboardEntry, Stroke, TurnScore } from "./game";

export interface ClientToServerEvents {
  "create-room": (data: { name: string; password: string }) => void;
  "join-room": (data: { roomId: string; name: string; password: string }) => void;
  "kick-player": (data: { roomId: string; targetName: string }) => void;
  "leave-room": (data: { roomId: string }, ack?: () => void) => void;
  "start-game": (data: { roomId: string }) => void;
  "restart-game": (data: { roomId: string }) => void;
  "return-to-lobby": (data: { roomId: string }) => void;
  "choose-word": (data: { roomId: string; word: string }) => void;
  "chat-message": (data: { roomId: string; message: string }) => void;
  "chat-sticker": (data: { roomId: string; sticker: string }) => void;
  "draw-event": (data: { roomId: string; data: unknown }) => void;
  "start-stroke": (data: { roomId: string; stroke: Stroke }) => void;
  "stroke-point": (data: { roomId: string; point: { x: number; y: number } }) => void;
  "change-color": (data: { roomId: string; color: string }) => void;
  "change-brush-size": (data: { roomId: string; size: number }) => void;
  "clear-canvas": (data: { roomId: string }) => void;
  "fill-canvas": (data: { roomId: string; color: string; x: number; y: number; id?: string }) => void;
  "undo-stroke": (data: { roomId: string }) => void;
  "undo-draw": (data: { roomId: string }) => void;
}

export interface ServerToClientEvents {
  "room-created": (data: { roomId: string; holder: boolean }) => void;
  "room-joined": (data: { roomId: string; reconnect: boolean }) => void;
  "join-error": (message: string) => void;
  "kick-error": (message: string) => void;
  "game-error": (message: string) => void;
  kicked: () => void;
  "players-update": (players: { id: string; name: string; score: number; connected: boolean }[]) => void;
  "holder-update": (holderId: string | null) => void;
  "game-state": (state: GameStatePayload) => void;
  "game-started": (data: { round: number }) => void;
  "round-update": (data: { round: number }) => void;
  "game-restarted": () => void;
  "returned-to-lobby": () => void;
  "session-replaced": () => void;
  "choose-phase-started": (data: {
    drawer: string;
    round: number;
    time: number;
    chooseEndsAt: number;
  }) => void;
  "drawer-word": (data: { word: string }) => void;
  "drawer-update": (data: { drawer: string }) => void;
  "choose-word": (data: { choices: string[]; time: number }) => void;
  "drawing-started": (data: { duration: number; hintDisplay?: string; mask?: string }) => void;
  "word-mask": (data: { mask: string }) => void;
  "hint-update": (data: { hintDisplay?: string; reveal?: string }) => void;
  "chat-message": (data: {
    type: "chat" | "system";
    from?: string;
    message: string;
    sticker?: string;
    senderRole?: "drawer" | "guessed" | "unguessed";
  }) => void;
  "guessed-players-update": (data: { guessedPlayers: string[] }) => void;
  "leaderboard-update": (leaderboard: LeaderboardEntry[]) => void;
  "all-players-guessed": () => void;
  "turn-ended": (data: { word: string; scores: TurnScore[] }) => void;
  "drawer-skipped": () => void;
  "game-ended": (data: { winner: LeaderboardEntry; leaderboard: LeaderboardEntry[] }) => void;
  "drawing-history": (history: CanvasItem[]) => void;
  "canvas-sync": (events: unknown[]) => void;
  "draw-event": (data: unknown) => void;
  "start-stroke": (stroke: Stroke) => void;
  "stroke-point": (point: { x: number; y: number }) => void;
  "clear-canvas": () => void;
  "canvas-cleared": () => void;
  "undo-draw": () => void;
  "fill-canvas": (data: { id: string; type: "fill"; color: string; x: number; y: number }) => void;
  "color-changed": (color: string) => void;
  "brush-size-changed": (size: number) => void;
}
