import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useUIStore } from "../stores/useUIStore";

/**
 * Intercepts the browser back button while in a room and shows leave confirmation.
 */
export function useRoomBackConfirm(enabled: boolean) {
  const navigate = useNavigate();
  const location = useLocation();
  const setShowLeaveConfirm = useUIStore((s) => s.setShowLeaveConfirm);
  const pathRef = useRef(location.pathname);
  pathRef.current = location.pathname;

  useEffect(() => {
    if (!enabled) return;

    window.history.pushState({ roomLeaveTrap: true }, "", window.location.href);

    const onPopState = () => {
      setShowLeaveConfirm(true);
      window.history.pushState({ roomLeaveTrap: true }, "", window.location.href);
      navigate(pathRef.current, { replace: true });
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [enabled, navigate, setShowLeaveConfirm]);
}
