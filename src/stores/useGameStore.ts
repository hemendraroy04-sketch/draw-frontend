import { create } from "zustand";
import type { LeaderboardEntry, TurnPhase, TurnScore } from "../types/game";

interface GameState {
  round: number;
  drawerId: string | null;
  drawerName: string;
  wordChoices: string[];
  chooseTime: number;
  wordMask: string;
  hintDisplay: string;
  hintReveal: string;
  drawerWord: string;
  drawDuration: number;
  chooseEndsAt?: number;
  drawEndsAt?: number;
  resultEndsAt?: number;
  guessedPlayerIds: string[];
  allGuessed: boolean;
  lastTurnWord: string;
  lastTurnScores: TurnScore[];
  drawerSkipped: boolean;
  gameOver: boolean;
  winner: LeaderboardEntry | null;
  finalLeaderboard: LeaderboardEntry[];
  setFromGameState: (state: {
    started: boolean;
    phase: TurnPhase;
    round: number;
    drawerId: string | null;
    guessedPlayers: string[];
    chooseEndsAt?: number;
    drawEndsAt?: number;
    resultEndsAt?: number;
  }) => void;
  setRound: (round: number) => void;
  setDrawer: (drawerId: string | null, drawerName: string) => void;
  setWordChoices: (choices: string[], time: number) => void;
  setWordMask: (mask: string) => void;
  setHintDisplay: (hintDisplay: string) => void;
  setHintReveal: (reveal: string) => void;
  setDrawerWord: (word: string) => void;
  setDrawDuration: (duration: number) => void;
  setChooseEndsAt: (endsAt: number) => void;
  setDrawEndsAt: (endsAt: number) => void;
  setResultEndsAt: (endsAt: number) => void;
  setGuessedPlayers: (ids: string[]) => void;
  setAllGuessed: (v: boolean) => void;
  setTurnEnded: (word: string, scores: TurnScore[]) => void;
  setDrawerSkipped: (v: boolean) => void;
  setGameEnded: (winner: LeaderboardEntry, leaderboard: LeaderboardEntry[]) => void;
  resetTurn: () => void;
  resetGame: () => void;
}

const initial = {
  round: 1,
  drawerId: null as string | null,
  drawerName: "",
  wordChoices: [] as string[],
  chooseTime: 10,
  wordMask: "",
  hintDisplay: "",
  hintReveal: "",
  drawerWord: "",
  drawDuration: 75,
  chooseEndsAt: undefined as number | undefined,
  drawEndsAt: undefined as number | undefined,
  resultEndsAt: undefined as number | undefined,
  guessedPlayerIds: [] as string[],
  allGuessed: false,
  lastTurnWord: "",
  lastTurnScores: [] as TurnScore[],
  drawerSkipped: false,
  gameOver: false,
  winner: null as LeaderboardEntry | null,
  finalLeaderboard: [] as LeaderboardEntry[],
};

export const useGameStore = create<GameState>((set) => ({
  ...initial,
  setFromGameState: (state) =>
    set({
      round: state.round,
      drawerId: state.drawerId,
      guessedPlayerIds: state.guessedPlayers,
      chooseEndsAt: state.chooseEndsAt,
      drawEndsAt: state.drawEndsAt,
      resultEndsAt: state.resultEndsAt,
    }),
  setRound: (round) => set({ round }),
  setDrawer: (drawerId, drawerName) => set({ drawerId, drawerName }),
  setWordChoices: (choices, time) => set({ wordChoices: choices, chooseTime: time }),
  setWordMask: (mask) => set({ wordMask: mask, hintDisplay: mask }),
  setHintDisplay: (hintDisplay) => set({ hintDisplay, wordMask: hintDisplay }),
  setHintReveal: (reveal) => set({ hintReveal: reveal }),
  setDrawerWord: (drawerWord) => set({ drawerWord }),
  setDrawDuration: (duration) => set({ drawDuration: duration }),
  setChooseEndsAt: (endsAt) => set({ chooseEndsAt: endsAt }),
  setDrawEndsAt: (endsAt) => set({ drawEndsAt: endsAt }),
  setResultEndsAt: (endsAt) => set({ resultEndsAt: endsAt }),
  setGuessedPlayers: (ids) => set({ guessedPlayerIds: ids }),
  setAllGuessed: (allGuessed) => set({ allGuessed }),
  setTurnEnded: (word, scores) =>
    set({
      lastTurnWord: word,
      lastTurnScores: scores,
      allGuessed: false,
      guessedPlayerIds: [],
    }),
  setDrawerSkipped: (drawerSkipped) => set({ drawerSkipped }),
  setGameEnded: (winner, leaderboard) =>
    set({ gameOver: true, winner, finalLeaderboard: leaderboard }),
  resetTurn: () =>
    set({
      wordChoices: [],
      wordMask: "",
      hintDisplay: "",
      hintReveal: "",
      drawerWord: "",
      guessedPlayerIds: [],
      allGuessed: false,
      lastTurnWord: "",
      lastTurnScores: [],
      drawerSkipped: false,
      chooseEndsAt: undefined,
      drawEndsAt: undefined,
      resultEndsAt: undefined,
    }),
  resetGame: () => set({ ...initial }),
}));
