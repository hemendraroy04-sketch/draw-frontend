import { useState, useRef, useEffect, useMemo } from "react";
import { Send } from "lucide-react";
import { useChatStore } from "../../stores/useChatStore";
import { useGameStore } from "../../stores/useGameStore";
import { useAuthStore } from "../../stores/useAuthStore";
import { useSocket } from "../../hooks/useSocket";
import { useIsDrawer } from "../../hooks/useIsDrawer";
import { useRoomStore } from "../../stores/useRoomStore";
import { isChatMessageVisible } from "../../lib/chatVisibility";
import { isTurnNameHighlight } from "../../lib/playerNameStyle";
import { getStickerSrc, STICKER_ICON } from "../../lib/stickers";
import { StickerPicker } from "./StickerPicker";
import { cn } from "../../lib/cn";

interface ChatPanelProps {
  className?: string;
  disabled?: boolean;
}

export function ChatPanel({ className, disabled }: ChatPanelProps) {
  const messages = useChatStore((s) => s.messages);
  const guessedPlayerIds = useGameStore((s) => s.guessedPlayerIds);
  const drawerId = useGameStore((s) => s.drawerId);
  const playerId = useAuthStore((s) => s.playerId);
  const { sendChat, sendSticker } = useSocket();
  const isDrawer = useIsDrawer();
  const phase = useRoomStore((s) => s.phase);
  const gameStarted = useRoomStore((s) => s.gameStarted);
  const [input, setInput] = useState("");
  const [stickerPickerOpen, setStickerPickerOpen] = useState(false);
  const messagesRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);

  const hasGuessed = !!playerId && guessedPlayerIds.includes(playerId);
  const chatDisabled = disabled ?? false;

  const players = useRoomStore((s) => s.players);
  const senderHighlighted = (from: string) => {
    const sender = players.find((p) => p.name === from);
    return sender
      ? isTurnNameHighlight(phase, sender.id, drawerId, guessedPlayerIds)
      : false;
  };

  const visibleMessages = useMemo(
    () =>
      messages.filter((msg) =>
        isChatMessageVisible(msg, {
          phase,
          gameStarted,
          isDrawer,
          hasGuessed,
        })
      ),
    [messages, phase, gameStarted, isDrawer, hasGuessed]
  );

  const SCROLL_THRESHOLD = 80;

  const isNearBottom = (el: HTMLDivElement) =>
    el.scrollHeight - el.scrollTop - el.clientHeight <= SCROLL_THRESHOLD;

  const handleMessagesScroll = () => {
    const el = messagesRef.current;
    if (!el) return;
    stickToBottomRef.current = isNearBottom(el);
  };

  useEffect(() => {
    const el = messagesRef.current;
    if (!el) return;
    if (stickToBottomRef.current || isNearBottom(el)) {
      el.scrollTop = el.scrollHeight;
      stickToBottomRef.current = true;
    }
  }, [visibleMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || chatDisabled) return;
    stickToBottomRef.current = true;
    sendChat(input);
    setInput("");
  };

  const handleStickerSelect = (stickerId: string) => {
    if (chatDisabled) return;
    stickToBottomRef.current = true;
    sendSticker(stickerId);
    setStickerPickerOpen(false);
  };

  const placeholder = () => {
    if (gameStarted && phase === "DRAWING" && !isDrawer && !hasGuessed) {
      return "Guess the word...";
    }
    return "Type a message...";
  };

  return (
    <div className={cn("flex flex-col h-full min-h-0 overflow-hidden", className)}>
      <div
        ref={messagesRef}
        onScroll={handleMessagesScroll}
        className="flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y space-y-2 p-3 min-h-0 [-webkit-overflow-scrolling:touch]"
      >
        {visibleMessages.length === 0 && (
          <p className="text-center text-sm text-muted py-8">
            {gameStarted && phase === "DRAWING" && !isDrawer && !hasGuessed
              ? "Guess to see more chat..."
              : "No messages yet. Say hello!"}
          </p>
        )}
        {visibleMessages.map((msg) => {
          const stickerSrc = msg.sticker ? getStickerSrc(msg.sticker) : undefined;

          return (
          <div
            key={msg.id}
            className={cn(
              "text-sm rounded-lg px-3 py-2",
              msg.type === "system"
                ? "bg-accent/25 text-secondary-dark text-center italic font-display"
                : "bg-surface border border-border/50"
            )}
          >
            {msg.type === "chat" && msg.from && (
              <div
                className={cn(
                  "font-medium",
                  senderHighlighted(msg.from)
                    ? "text-guessed font-display font-semibold"
                    : "text-primary"
                )}
              >
                {msg.from}:
              </div>
            )}
            {msg.message ? (
              <span className="text-text/90">{msg.message}</span>
            ) : null}
            {stickerSrc ? (
              <img
                src={stickerSrc}
                alt=""
                draggable={false}
                className={cn(
                  "block w-[60%] max-w-full object-contain",
                  msg.type === "chat" && msg.from && "mt-1"
                )}
              />
            ) : null}
          </div>
          );
        })}
      </div>
      <form
        onSubmit={handleSend}
        className="relative shrink-0 border-t border-border p-3 flex gap-2 bg-panel"
      >
        <StickerPicker
          open={stickerPickerOpen}
          onClose={() => setStickerPickerOpen(false)}
          onSelect={handleStickerSelect}
          disabled={chatDisabled}
        />
        <button
          type="button"
          onClick={() => setStickerPickerOpen((open) => !open)}
          disabled={chatDisabled}
          aria-label="Open stickers"
          className={cn(
            "shrink-0 rounded-2xl border border-border bg-surface p-1.5 transition-colors hover:border-primary/40 hover:bg-accent/20 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed",
            stickerPickerOpen && "border-primary/50 bg-accent/20"
          )}
        >
          <img
            src={STICKER_ICON}
            alt=""
            draggable={false}
            className="h-7 w-7 object-contain"
          />
        </button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder()}
          disabled={chatDisabled}
          maxLength={200}
          className="flex-1 rounded-2xl border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-muted/60 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-40"
        />
        <button
          type="submit"
          disabled={chatDisabled || !input.trim()}
          className="rounded-2xl bg-primary px-3 py-2 text-primary-foreground disabled:opacity-40 transition-colors hover:bg-primary-dark cursor-pointer disabled:cursor-not-allowed shadow-sm shadow-primary/20"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
