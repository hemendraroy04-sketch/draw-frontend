import { Clock, Pencil, Sparkles } from "lucide-react";
import { useGameStore } from "../../stores/useGameStore";
import { useRoomStore } from "../../stores/useRoomStore";
import { useCountdown } from "../../hooks/useCountdown";
import { useIsDrawer } from "../../hooks/useIsDrawer";
import { Badge } from "../ui/Badge";

export function RoundHeader() {
  const round = useGameStore((s) => s.round);
  const drawerName = useGameStore((s) => s.drawerName);
  const hintDisplay = useGameStore((s) => s.hintDisplay);
  const drawerWord = useGameStore((s) => s.drawerWord);
  const lastTurnWord = useGameStore((s) => s.lastTurnWord);
  const chooseEndsAt = useGameStore((s) => s.chooseEndsAt);
  const drawEndsAt = useGameStore((s) => s.drawEndsAt);
  const phase = useRoomStore((s) => s.phase);
  const allGuessed = useGameStore((s) => s.allGuessed);
  const isDrawer = useIsDrawer();

  const chooseSeconds = useCountdown(phase === "CHOOSING" ? chooseEndsAt : undefined);
  const drawSeconds = useCountdown(phase === "DRAWING" ? drawEndsAt : undefined);

  const renderWordHint = () => {
    if (phase === "DRAWING") {
      if (isDrawer) {
        return drawerWord || "Loading word…";
      }
      return hintDisplay || "_ _ _";
    }

    if (phase === "RESULT" && lastTurnWord) {
      return lastTurnWord;
    }

    return null;
  };

  const wordHint = renderWordHint();

  return (
    <header className="shrink-0 min-h-[44px] flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-border bg-panel/80 backdrop-blur-sm">
      <div className="flex items-center gap-2 flex-wrap min-w-0">
        <Badge variant="primary">Round {round}/3</Badge>
        {drawerName && (
          <Badge variant={phase === "DRAWING" ? "guessed" : "secondary"}>
            <Pencil size={10} />
            {drawerName}
          </Badge>
        )}
        {phase === "CHOOSING" && drawerName && (
          <Badge variant="muted">choosing a word…</Badge>
        )}
        {allGuessed && phase === "DRAWING" && (
          <Badge variant="accent">
            <Sparkles size={10} />
            All guessed!
          </Badge>
        )}
      </div>

      <div className="flex items-center gap-3 min-h-[28px]">
        {phase === "CHOOSING" && (
          <span className="flex items-center gap-1 text-sm text-primary font-display font-semibold whitespace-nowrap">
            <Clock size={14} />
            {chooseSeconds}s
          </span>
        )}

        {phase === "RESULT" && (
          <span className="text-sm text-muted whitespace-nowrap">Turn complete</span>
        )}

        {wordHint && (
          <span
            className={`text-sm tracking-widest whitespace-nowrap ${
              isDrawer && phase === "DRAWING"
                ? "font-display font-bold text-drawer-word"
                : "font-mono text-text"
            }`}
          >
            {wordHint}
          </span>
        )}

        {phase === "DRAWING" && (
          <span className="flex items-center gap-1 text-sm text-primary font-display font-semibold whitespace-nowrap">
            <Clock size={14} />
            {drawSeconds}s
          </span>
        )}
      </div>
    </header>
  );
}
