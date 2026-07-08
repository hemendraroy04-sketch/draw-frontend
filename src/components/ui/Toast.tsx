import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, X } from "lucide-react";
import { useUIStore } from "../../stores/useUIStore";

export function Toast() {
  const error = useUIStore((s) => s.error);
  const setError = useUIStore((s) => s.setError);

  return (
    <AnimatePresence>
      {error && (
        <motion.div
          className="fixed bottom-4 left-1/2 z-50 flex max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl border border-danger/30 bg-panel px-4 py-3 shadow-panel"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
        >
          <AlertCircle size={18} className="shrink-0 text-danger" />
          <p className="flex-1 text-sm text-text">{error}</p>
          <button
            onClick={() => setError(null)}
            className="text-muted hover:text-text cursor-pointer"
          >
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
