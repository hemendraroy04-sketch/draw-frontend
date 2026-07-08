import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { useGameStore } from "../../stores/useGameStore";
import { useCountdown } from "../../hooks/useCountdown";
import { useSocket } from "../../hooks/useSocket";
import { useIsDrawer } from "../../hooks/useIsDrawer";

export function WordSelection() {
  const wordChoices = useGameStore((s) => s.wordChoices);
  const chooseEndsAt = useGameStore((s) => s.chooseEndsAt);
  const drawerName = useGameStore((s) => s.drawerName);
  const seconds = useCountdown(chooseEndsAt);
  const { chooseWord } = useSocket();
  const isDrawer = useIsDrawer();

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-center justify-center bg-overlay backdrop-blur-sm p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="w-full max-w-lg rounded-2xl border border-border bg-panel p-8 shadow-panel"
        initial={{ scale: 0.95, y: 12 }}
        animate={{ scale: 1, y: 0 }}
      >
        {!isDrawer ? (
          <div className="text-center">
            <p className="text-muted text-sm mb-2">Waiting for drawer</p>
            <h2 className="text-2xl font-semibold text-primary">{drawerName}</h2>
            <p className="text-muted mt-2">is choosing a word…</p>
            <div className="flex items-center justify-center gap-2 mt-6 text-primary">
              <Clock size={18} />
              <span className="text-3xl font-mono font-bold">{seconds}</span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold mb-2">Choose a word</h2>
              <div className="flex items-center justify-center gap-2 text-primary">
                <Clock size={18} />
                <span className="text-3xl font-mono font-bold">{seconds}</span>
              </div>
            </div>

            <div className="grid gap-3">
              {wordChoices.map((word, i) => (
                <motion.button
                  key={word}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => chooseWord(word)}
                  className="w-full rounded-2xl border border-border bg-surface px-6 py-4 text-lg font-display font-semibold text-text hover:border-primary hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer shadow-sm"
                >
                  {word}
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
