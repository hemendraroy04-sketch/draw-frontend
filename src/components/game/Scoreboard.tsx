import { Crown, Trophy, UserX } from "lucide-react";
import { useRoomStore } from "../../stores/useRoomStore";
import { useGameStore } from "../../stores/useGameStore";
import { useAuthStore } from "../../stores/useAuthStore";
import { useIsHost } from "../../hooks/useIsHost";
import { useSocket } from "../../hooks/useSocket";
import { isTurnNameHighlight } from "../../lib/playerNameStyle";
import { cn } from "../../lib/cn";
import { Button } from "../ui/Button";

interface ScoreboardProps {
  className?: string;
  compact?: boolean;
  showKick?: boolean;
}

export function Scoreboard({ className, compact = false, showKick = true }: ScoreboardProps) {
  const players = useRoomStore((s) => s.players);
  const phase = useRoomStore((s) => s.phase);
  const guessedPlayerIds = useGameStore((s) => s.guessedPlayerIds);
  const drawerId = useGameStore((s) => s.drawerId);
  const holderId = useRoomStore((s) => s.holderId);
  const playerId = useAuthStore((s) => s.playerId);
  const isHost = useIsHost();
  const { kickPlayer } = useSocket();

  const sorted = [...players]
    .filter((p) => p.connected)
    .sort((a, b) => b.score - a.score);

  return (
    <div className={cn("flex flex-col", className)}>
      {!compact && (
        <div className="flex items-center gap-2 px-3 py-3 border-b border-border">
          <Trophy size={16} className="text-primary" />
          <h3 className="text-sm font-display font-semibold text-primary">Scoreboard</h3>
        </div>
      )}
      <ul className={cn("overflow-y-auto", compact ? "space-y-1 p-2" : "space-y-1.5 p-3")}>
        {sorted.map((player, i) => {
          const isMe = player.id === playerId;
          const isHolder = player.id === holderId;
          const highlightedThisTurn = isTurnNameHighlight(
            phase,
            player.id,
            drawerId,
            guessedPlayerIds
          );

          return (
            <li
              key={player.id}
              className={cn(
                "flex items-center justify-between rounded-lg px-3 py-2",
                highlightedThisTurn
                  ? "bg-guessed-muted border border-guessed/35"
                  : isMe
                    ? "bg-primary/10 border border-primary/20"
                    : "bg-surface"
              )}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs text-muted w-4">{i + 1}</span>
                <span
                  className={cn(
                    "text-sm truncate font-medium",
                    highlightedThisTurn ? "text-guessed font-display font-semibold" : "text-text"
                  )}
                >
                  {player.name}
                </span>
                {isHolder && <Crown size={12} className="text-accent shrink-0" />}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-sm font-display font-semibold text-primary">
                  {player.score}
                </span>
                {showKick && isHost && !isMe && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => kickPlayer(player.name)}
                    className="!px-2 !py-1"
                  >
                    <UserX size={14} />
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
