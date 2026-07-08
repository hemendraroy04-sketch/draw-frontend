import { Play, LogOut } from "lucide-react";
import { useRoomStore } from "../../stores/useRoomStore";
import { useIsHost } from "../../hooks/useIsHost";
import { useSocket } from "../../hooks/useSocket";
import { CopyButton } from "../common/CopyButton";
import { PlayerList } from "../common/PlayerList";
import { ChatPanel } from "../game/ChatPanel";
import { Button } from "../ui/Button";

export function WaitingRoom() {
  const roomId = useRoomStore((s) => s.roomId);
  const players = useRoomStore((s) => s.players);
  const isHost = useIsHost();
  const { startGame, leave } = useSocket();

  const connectedCount = players.filter((p) => p.connected).length;
  const canStart = connectedCount >= 2;

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden p-4 max-w-5xl mx-auto w-full lg:flex-row">
      <div className="min-h-0 flex-1 overflow-y-auto lg:overflow-visible">
        <div className="flex flex-col gap-6">
        <div className="text-center lg:text-left">
          <h2 className="text-2xl font-bold mb-1">Waiting Room</h2>
          <p className="text-muted text-sm">Share the code with friends to join</p>
        </div>

        <div className="rounded-2xl border border-border bg-panel p-6 text-center shadow-panel">
          <p className="text-sm text-muted mb-2 font-display">Room Code</p>
          <p className="text-4xl font-display font-bold tracking-[0.2em] text-primary mb-4">
            {roomId}
          </p>
          <CopyButton text={roomId ?? ""} label="Copy Code" />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-muted mb-3">
            Players ({connectedCount})
          </h3>
          <PlayerList showKick />
        </div>

        <div className="flex gap-3 mt-auto">
          {isHost && (
            <Button
              className="flex-1"
              size="lg"
              onClick={startGame}
              disabled={!canStart}
            >
              <Play size={18} />
              Start Game
            </Button>
          )}
          {!isHost && (
            <p className="text-sm text-muted text-center flex-1 py-3">
              Waiting for host to start the game...
            </p>
          )}
          <Button variant="ghost" onClick={leave}>
            <LogOut size={18} />
          </Button>
        </div>

        {!canStart && isHost && (
          <p className="text-xs text-muted text-center">
            Need at least 2 players to start
          </p>
        )}
        </div>
      </div>

      <div className="flex h-[min(42dvh,340px)] shrink-0 flex-col overflow-hidden rounded-2xl border border-border bg-panel shadow-panel lg:h-auto lg:min-h-0 lg:w-80 lg:flex-1 lg:max-h-full">
        <div className="shrink-0 px-4 py-3 border-b border-border">
          <h3 className="text-sm font-display font-semibold text-primary">Lobby Chat</h3>
        </div>
        <ChatPanel className="min-h-0 flex-1" />
      </div>
    </div>
  );
}
