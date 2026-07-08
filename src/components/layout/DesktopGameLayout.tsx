import { DrawingCanvas } from "../game/DrawingCanvas";
import { DrawingToolbar } from "../game/DrawingToolbar";
import { ChatPanel } from "../game/ChatPanel";
import { Scoreboard } from "../game/Scoreboard";
import { RoundHeader } from "../game/RoundHeader";
import { useIsDrawer } from "../../hooks/useIsDrawer";

export function DesktopGameLayout() {
  const isDrawer = useIsDrawer();

  return (
    <div className="flex flex-col h-full min-h-0 overflow-hidden">
      <RoundHeader />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <aside className="w-52 shrink-0 border-r border-border bg-panel flex flex-col">
          <Scoreboard className="flex-1" />
        </aside>

        <main className="flex flex-1 min-w-0 flex-col p-3 gap-2 min-h-0">
          <DrawingCanvas className="flex-1" />
          {isDrawer && <DrawingToolbar horizontal />}
        </main>

        <aside className="w-64 shrink-0 border-l border-border bg-panel flex flex-col min-h-0 overflow-hidden">
          <div className="shrink-0 px-3 py-2 border-b border-border">
            <h3 className="text-sm font-display font-semibold text-primary">Chat</h3>
          </div>
          <ChatPanel className="flex-1 min-h-0" />
        </aside>
      </div>
    </div>
  );
}
