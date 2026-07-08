import { useParams, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { getSession } from "../lib/session";
import { WaitingRoom } from "../components/lobby/WaitingRoom";
import { WordSelection } from "../components/game/WordSelection";
import { DesktopGameLayout } from "../components/layout/DesktopGameLayout";
import { MobileGameLayout } from "../components/layout/MobileGameLayout";
import { ResultScreen } from "../components/game/ResultScreen";
import { GameOverScreen } from "../components/game/GameOverScreen";
import { useRoomStore } from "../stores/useRoomStore";
import { useGameStore } from "../stores/useGameStore";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useRoomBackConfirm } from "../hooks/useRoomBackConfirm";

export function RoomPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const storedRoomId = useRoomStore((s) => s.roomId);
  const phase = useRoomStore((s) => s.phase);
  const gameStarted = useRoomStore((s) => s.gameStarted);
  const gameOver = useGameStore((s) => s.gameOver);
  const isMobile = useMediaQuery("(max-width: 1023px)");

  const inRoom = !!roomId && storedRoomId === roomId;
  useRoomBackConfirm(inRoom);

  if (!roomId) return <Navigate to="/" replace />;

  if (!storedRoomId || storedRoomId !== roomId) {
    const session = getSession();
    if (!session || session.roomId !== roomId) {
      return <Navigate to="/" replace />;
    }
    return (
      <div className="flex h-full items-center justify-center p-4">
        <p className="text-muted text-sm">Joining room...</p>
      </div>
    );
  }

  if (gameOver) {
    return <GameOverScreen />;
  }

  if (!gameStarted && phase === "WAITING") {
    return (
      <div className="h-full min-h-0 overflow-hidden">
        <WaitingRoom />
      </div>
    );
  }

  const GameLayout = isMobile ? MobileGameLayout : DesktopGameLayout;

  return (
    <div className="h-full overflow-hidden">
      <GameLayout />
      <AnimatePresence>
        {phase === "CHOOSING" && <WordSelection key="choosing" />}
        {phase === "RESULT" && <ResultScreen key="result" />}
      </AnimatePresence>
    </div>
  );
}
