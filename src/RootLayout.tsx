import { Outlet } from "react-router-dom";
import { SoundProvider } from "react-sounds";
import { SocketProvider } from "./providers/SocketProvider";
import { RejoinModal } from "./components/lobby/RejoinModal";
import { LeaveRoomModal } from "./components/lobby/LeaveRoomModal";
import { Toast } from "./components/ui/Toast";
import { SoundController } from "./components/audio/SoundController";
import { SOUNDS } from "./lib/sounds";

const PRELOAD_SOUNDS = Object.values(SOUNDS);

export function RootLayout() {
  return (
    <SoundProvider preload={PRELOAD_SOUNDS}>
      <SocketProvider>
        <SoundController />
        <div className="relative h-full flex flex-col">
          <Outlet />
        </div>
        <RejoinModal />
        <LeaveRoomModal />
        <Toast />
      </SocketProvider>
    </SoundProvider>
  );
}
