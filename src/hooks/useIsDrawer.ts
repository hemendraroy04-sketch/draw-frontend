import { useAuthStore } from "../stores/useAuthStore";
import { useGameStore } from "../stores/useGameStore";

export function useIsDrawer() {
  const playerId = useAuthStore((s) => s.playerId);
  const playerName = useAuthStore((s) => s.name);
  const drawerId = useGameStore((s) => s.drawerId);
  const drawerName = useGameStore((s) => s.drawerName);

  if (playerId && drawerId) {
    return playerId === drawerId;
  }

  return !!playerName && playerName === drawerName;
}
