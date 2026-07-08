import { X } from "lucide-react";
import { STICKERS } from "../../lib/stickers";
import { cn } from "../../lib/cn";

interface StickerPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (stickerId: string) => void;
  disabled?: boolean;
}

export function StickerPicker({
  open,
  onClose,
  onSelect,
  disabled,
}: StickerPickerProps) {
  if (!open) return null;

  return (
    <div className="absolute bottom-full left-0 right-0 z-20 mb-2 px-3">
      <div className="relative rounded-2xl border border-border bg-panel shadow-lg shadow-primary/10">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close stickers"
          className="absolute top-2 right-2 z-10 rounded-lg p-1 text-muted transition-colors hover:bg-surface hover:text-text cursor-pointer"
        >
          <X size={16} />
        </button>
        <div
          className={cn(
            "max-h-44 overflow-y-auto overscroll-y-contain touch-pan-y p-3 pt-9 [-webkit-overflow-scrolling:touch]",
            disabled && "pointer-events-none opacity-40"
          )}
        >
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-3">
            {STICKERS.map((sticker) => (
              <button
                key={sticker.id}
                type="button"
                disabled={disabled}
                onClick={() => onSelect(sticker.id)}
                className="aspect-square rounded-xl border border-border/60 bg-surface p-1.5 transition-colors hover:border-primary/40 hover:bg-accent/20 cursor-pointer disabled:cursor-not-allowed"
              >
                <img
                  src={sticker.src}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-contain"
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
