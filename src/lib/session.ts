import { SESSION_KEY } from "../config/env";
import type { DrawSession } from "../types/game";

export function getSession(): DrawSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DrawSession;
  } catch {
    return null;
  }
}

export function saveSession(session: DrawSession) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}
