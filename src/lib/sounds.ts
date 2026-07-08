import { playSound, setSoundEnabled } from "react-sounds";

export const SOUNDS = {
  playerJoin: "notification/info",
  playerLeave: "ui/blocked",
  correctGuess: "ui/success_blip",
  turnEnd: "ui/success_chime",
  drawTimerStart: "notification/message",
} as const;

export type GameSoundKey = keyof typeof SOUNDS;

type SoundPlayer = (key: GameSoundKey) => void;

let soundPlayer: SoundPlayer | null = null;

export function registerSoundPlayer(player: SoundPlayer | null) {
  soundPlayer = player;
}

export function enableSounds() {
  setSoundEnabled(true);
}

export async function playGameSound(key: GameSoundKey, volume = 0.75) {
  const name = SOUNDS[key];
  try {
    if (soundPlayer) {
      soundPlayer(key);
      return;
    }
    await playSound(name, { volume });
  } catch (err) {
    console.warn(`[sounds] failed to play ${name}:`, err);
  }
}
