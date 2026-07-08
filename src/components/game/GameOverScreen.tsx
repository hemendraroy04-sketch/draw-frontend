import { motion } from "framer-motion";
import { Crown, LogOut, Trophy } from "lucide-react";
import { useGameStore } from "../../stores/useGameStore";
import { useIsHost } from "../../hooks/useIsHost";
import { useSocket } from "../../hooks/useSocket";
import { Button } from "../ui/Button";

export function GameOverScreen() {
  const winner = useGameStore((s) => s.winner);
  const finalLeaderboard = useGameStore((s) => s.finalLeaderboard);
  const isHost = useIsHost();
  const { returnToLobby } = useSocket();

  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-y-auto overscroll-y-contain touch-pan-y bg-overlay backdrop-blur-md p-4 [-webkit-overflow-scrolling:touch]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex min-h-full items-center justify-center py-4">
        <motion.div
          className="w-full max-w-lg max-h-[min(85dvh,720px)] overflow-y-auto overscroll-y-contain rounded-2xl border border-border bg-panel p-6 sm:p-8 shadow-panel"
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
        >
        <div className="text-center mb-8">
          <Trophy size={40} className="mx-auto text-primary mb-4" />
          <h2 className="text-2xl font-bold mb-4">Game Over!</h2>
          {winner && (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-accent/30 bg-accent/10 px-6 py-4">
              <Crown size={24} className="text-accent" />
              <div className="text-left">
                <p className="text-xs text-muted">Winner</p>
                <p className="text-xl font-bold text-accent">{winner.name}</p>
                <p className="text-sm text-primary font-display font-semibold">{winner.score} points</p>
              </div>
            </div>
          )}
        </div>

        <div className="mb-8">
          <h3 className="text-sm font-semibold text-muted mb-3">Final Leaderboard</h3>
          <ul className="space-y-2">
            {finalLeaderboard.map((player, i) => (
              <li
                key={player.id}
                className="flex items-center justify-between rounded-xl bg-surface px-4 py-2.5"
              >
                <div className="flex items-center gap-3">
                  <span className="text-muted text-sm w-4">{i + 1}</span>
                  <span className="font-medium">{player.name}</span>
                </div>
                <span className="text-primary font-display font-semibold">{player.score}</span>
              </li>
            ))}
          </ul>
        </div>

        {isHost ? (
          <Button className="w-full" size="lg" onClick={returnToLobby}>
            <LogOut size={18} />
            Back to Lobby
          </Button>
        ) : (
          <p className="text-center text-sm text-muted">
            Waiting for host to return to lobby...
          </p>
        )}
        </motion.div>
      </div>
    </motion.div>
  );
}
