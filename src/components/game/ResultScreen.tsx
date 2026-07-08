import { motion } from "framer-motion";
import { Clock, Sparkles } from "lucide-react";
import { useGameStore } from "../../stores/useGameStore";
import { useCountdown } from "../../hooks/useCountdown";

export function ResultScreen() {
  const lastTurnWord = useGameStore((s) => s.lastTurnWord);
  const lastTurnScores = useGameStore((s) => s.lastTurnScores);
  const resultEndsAt = useGameStore((s) => s.resultEndsAt);
  const drawerSkipped = useGameStore((s) => s.drawerSkipped);
  const seconds = useCountdown(resultEndsAt);

  return (
    <motion.div
      className="fixed inset-0 z-40 overflow-y-auto overscroll-y-contain touch-pan-y bg-overlay backdrop-blur-sm p-4 [-webkit-overflow-scrolling:touch]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="flex min-h-full items-center justify-center py-4">
        <motion.div
          className="w-full max-w-md max-h-[min(85dvh,640px)] overflow-y-auto overscroll-y-contain rounded-2xl border border-border bg-panel p-6 sm:p-8 text-center shadow-panel"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
        {drawerSkipped ? (
          <>
            <p className="text-muted mb-2">Drawer disconnected</p>
            <h2 className="text-xl font-semibold text-accent">Turn skipped</h2>
          </>
        ) : (
          <>
            <p className="text-muted text-sm mb-2">The word was</p>
            <h2 className="text-3xl font-bold text-primary mb-6">{lastTurnWord}</h2>

            {lastTurnScores.length > 0 && (
              <div className="mb-6 space-y-2">
                <p className="text-sm text-muted flex items-center justify-center gap-1">
                  <Sparkles size={14} />
                  Score gains
                </p>
                {lastTurnScores.map((s, i) => (
                  <div
                    key={i}
                    className="flex justify-between rounded-lg bg-surface px-4 py-2 text-sm"
                  >
                    <span>{s.player ?? "Player"}</span>
                    <span className="text-primary font-display font-semibold">+{s.points}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        <div className="flex items-center justify-center gap-2 text-muted">
          <Clock size={16} />
          <span className="text-sm">Next round in {seconds}s</span>
        </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
