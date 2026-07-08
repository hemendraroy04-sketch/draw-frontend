import { useAuthStore } from "../stores/useAuthStore";
import { useRoomStore } from "../stores/useRoomStore";

export function useIsHost() {
  const playerId = useAuthStore((s) => s.playerId);
  const holderId = useRoomStore((s) => s.holderId);
  return !!playerId && playerId === holderId;
}
