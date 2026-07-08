import { useState } from "react";
import { DrawingCanvas } from "../game/DrawingCanvas";
import { DrawingToolbar } from "../game/DrawingToolbar";
import { ChatPanel } from "../game/ChatPanel";
import { Scoreboard } from "../game/Scoreboard";
import { RoundHeader } from "../game/RoundHeader";
import { Tabs } from "../ui/Tabs";
import { useIsDrawer } from "../../hooks/useIsDrawer";

export function MobileGameLayout() {
  const isDrawer = useIsDrawer();
  const [tab, setTab] = useState("chat");

  return (
    <div className="flex flex-col h-full min-h-0 overflow-hidden">
      <RoundHeader />

      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="flex-[3] min-h-0 p-2">
          <DrawingCanvas className="h-full" />
        </div>

        {isDrawer && (
          <div className="shrink-0 border-t border-border">
            <DrawingToolbar horizontal />
          </div>
        )}

        <div className="flex-[2] min-h-0 flex flex-col border-t border-border bg-panel shrink-0">
          <Tabs
            tabs={[
              { id: "chat", label: "Chat" },
              { id: "players", label: "Scores" },
            ]}
            active={tab}
            onChange={setTab}
          />
          <div className="flex-1 min-h-0 overflow-hidden">
            {tab === "chat" ? (
              <ChatPanel className="h-full" />
            ) : (
              <Scoreboard className="h-full" compact />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
