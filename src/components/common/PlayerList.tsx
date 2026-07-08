import { Crown, UserX } from "lucide-react";
import { useRoomStore } from "../../stores/useRoomStore";
import { useAuthStore } from "../../stores/useAuthStore";
import { useIsHost } from "../../hooks/useIsHost";
import { useSocket } from "../../hooks/useSocket";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

interface PlayerListProps {
  showKick?: boolean;
  compact?: boolean;
}

export function PlayerList({ showKick = false, compact = false }: PlayerListProps) {
  const players = useRoomStore((s) => s.players);
  const holderId = useRoomStore((s) => s.holderId);
  const playerId = useAuthStore((s) => s.playerId);
  const isHost = useIsHost();
  const { kickPlayer } = useSocket();

  const connected = players.filter((p) => p.connected);

  return (
    <ul className={compact ? "space-y-1" : "space-y-2"}>
      {connected.map((player) => {
        const isMe = player.id === playerId;
        const isHolder = player.id === holderId;

        return (
          <li
            key={player.id}
            className={`flex items-center justify-between rounded-xl border border-border bg-surface px-3 ${compact ? "py-2" : "py-2.5"}`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className={`truncate text-sm ${isMe ? "text-primary font-medium" : "text-text"}`}>
                {player.name}
                {isMe && " (you)"}
              </span>
              {isHolder && (
                <Badge variant="accent">
                  <Crown size={10} />
                  Host
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {!compact && (
                <span className="text-xs text-muted">{player.score} pts</span>
              )}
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
      {connected.length === 0 && (
        <p className="text-sm text-muted text-center py-4">No players connected</p>
      )}
    </ul>
  );
}
