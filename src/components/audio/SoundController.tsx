import { useEffect, useRef } from "react";
import { useSound } from "react-sounds";
import { Howler } from "howler";
import {
  enableSounds,
  registerSoundPlayer,
  SOUNDS,
  type GameSoundKey,
} from "../../lib/sounds";

const VOLUME = 0.75;

export function SoundController() {
  const join = useSound(SOUNDS.playerJoin);
  const leave = useSound(SOUNDS.playerLeave);
  const correctGuess = useSound(SOUNDS.correctGuess);
  const turnEnd = useSound(SOUNDS.turnEnd);
  const drawStart = useSound(SOUNDS.drawTimerStart);

  const soundsRef = useRef({
    playerJoin: join,
    playerLeave: leave,
    correctGuess,
    turnEnd,
    drawTimerStart: drawStart,
  });
  soundsRef.current = {
    playerJoin: join,
    playerLeave: leave,
    correctGuess,
    turnEnd,
    drawTimerStart: drawStart,
  };

  useEffect(() => {
    enableSounds();

    const unlock = () => {
      if (Howler.ctx?.state === "suspended") {
        void Howler.ctx.resume();
      }
    };

    document.addEventListener("pointerdown", unlock, { passive: true });
    document.addEventListener("keydown", unlock, { passive: true });

    return () => {
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => {
    registerSoundPlayer((key: GameSoundKey) => {
      const hook = soundsRef.current[key];
      void hook.play({ volume: VOLUME });
    });

    return () => registerSoundPlayer(null);
  }, []);

  return null;
}
