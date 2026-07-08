import { useEffect, useState } from "react";
import { getRemainingSeconds } from "../lib/timers";

export function useCountdown(endsAt?: number) {
  const [seconds, setSeconds] = useState(() => getRemainingSeconds(endsAt));

  useEffect(() => {
    setSeconds(getRemainingSeconds(endsAt));
    if (!endsAt) return;

    const id = setInterval(() => {
      setSeconds(getRemainingSeconds(endsAt));
    }, 250);

    return () => clearInterval(id);
  }, [endsAt]);

  return seconds;
}
