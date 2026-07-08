import type { ReactNode } from "react";
import { Undo2, Trash2, PaintBucket } from "lucide-react";
import { useCanvasStore } from "../../stores/useCanvasStore";
import { useRoomStore } from "../../stores/useRoomStore";
import { emit } from "../../lib/socket";
import { PALETTE, BRUSH_SIZES } from "../../lib/canvas";
import { cn } from "../../lib/cn";

interface DrawingToolbarProps {
  horizontal?: boolean;
}

export function DrawingToolbar({ horizontal = false }: DrawingToolbarProps) {
  const color = useCanvasStore((s) => s.color);
  const brushSize = useCanvasStore((s) => s.brushSize);
  const activeTool = useCanvasStore((s) => s.activeTool);
  const setColor = useCanvasStore((s) => s.setColor);
  const setBrushSize = useCanvasStore((s) => s.setBrushSize);
  const setActiveTool = useCanvasStore((s) => s.setActiveTool);
  const roomId = useRoomStore((s) => s.roomId);

  const handleColor = (c: string) => {
    setColor(c);
    if (roomId) emit("change-color", { roomId, color: c });
  };

  const handleSize = (size: number) => {
    setBrushSize(size);
    if (roomId) emit("change-brush-size", { roomId, size });
  };

  const handleUndo = () => {
    if (roomId) emit("undo-draw", { roomId });
  };

  const handleClear = () => {
    if (roomId) emit("clear-canvas", { roomId });
  };

  const handleFillTool = () => {
    setActiveTool(activeTool === "fill" ? "brush" : "fill");
  };

  return (
    <div
      className={cn(
        "flex gap-3 p-3 border-border bg-panel",
        horizontal
          ? "flex-row items-center overflow-x-auto border-t"
          : "flex-col border-l"
      )}
    >
      <div className={cn("flex gap-1.5", horizontal ? "flex-row shrink-0" : "flex-wrap")}>
        {PALETTE.map((c) => (
          <button
            key={c}
            onClick={() => handleColor(c)}
            className={cn(
              "rounded-full border-2 transition-transform hover:scale-110 cursor-pointer",
              horizontal ? "w-8 h-8" : "w-7 h-7",
              color === c
                ? "border-primary scale-110 ring-2 ring-primary/40"
                : "border-border"
            )}
            style={{ backgroundColor: c }}
            aria-label={`Color ${c}`}
          />
        ))}
      </div>

      <div className={cn("flex gap-1", horizontal ? "flex-row shrink-0" : "flex-wrap")}>
        {BRUSH_SIZES.map((size) => (
          <button
            key={size}
            onClick={() => handleSize(size)}
            className={cn(
              "flex items-center justify-center rounded-lg border transition-colors cursor-pointer",
              horizontal ? "w-9 h-9" : "w-8 h-8",
              brushSize === size
                ? "border-primary bg-primary/20"
                : "border-border bg-surface hover:border-primary/50"
            )}
          >
            <div
              className="rounded-full bg-text"
              style={{ width: Math.min(size, 14), height: Math.min(size, 14) }}
            />
          </button>
        ))}
      </div>

      <div className={cn("flex gap-1", horizontal ? "flex-row shrink-0" : "flex-col")}>
        <ToolButton onClick={handleUndo} label="Undo">
          <Undo2 size={horizontal ? 18 : 16} />
        </ToolButton>
        <ToolButton onClick={handleClear} label="Clear">
          <Trash2 size={horizontal ? 18 : 16} />
        </ToolButton>
        <ToolButton
          onClick={handleFillTool}
          label={activeTool === "fill" ? "Fill (click canvas)" : "Fill tool"}
          active={activeTool === "fill"}
        >
          <PaintBucket size={horizontal ? 18 : 16} />
        </ToolButton>
      </div>
    </div>
  );
}

function ToolButton({
  onClick,
  label,
  children,
  active = false,
}: {
  onClick: () => void;
  label: string;
  children: ReactNode;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-pressed={active}
      className={cn(
        "flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-sm transition-colors cursor-pointer min-w-[44px] min-h-[44px]",
        active
          ? "border-primary bg-primary/20 text-primary"
          : "border-border bg-surface text-muted hover:text-text hover:border-primary/50"
      )}
    >
      {children}
      <span className="sr-only">{label}</span>
    </button>
  );
}
