import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { getSocket, emit } from "../lib/socket";
import { getSession, saveSession, clearSession } from "../lib/session";
import { useAuthStore } from "../stores/useAuthStore";
import { useRoomStore } from "../stores/useRoomStore";
import { useGameStore } from "../stores/useGameStore";
import { useChatStore } from "../stores/useChatStore";
import { useCanvasStore } from "../stores/useCanvasStore";
import { useUIStore } from "../stores/useUIStore";
import type { PublicPlayer, TurnScore } from "../types/game";
import { playGameSound } from "../lib/sounds";

const GUESS_SYSTEM_SUFFIX = "guessed the word!";

interface SocketContextValue {
  createRoom: (name: string, password: string) => void;
  joinRoom: (roomId: string, name: string, password: string) => void;
  kickPlayer: (targetName: string) => void;
  startGame: () => void;
  restartGame: () => void;
  returnToLobby: () => void;
  chooseWord: (word: string) => void;
  sendChat: (message: string) => void;
  sendSticker: (stickerId: string) => void;
  rejoin: () => void;
  leave: () => void;
  confirmLeave: () => void;
}

export const SocketContext = createContext<SocketContextValue | null>(null);

function toPublicPlayers(
  players: { id: string; name: string; score: number; connected: boolean }[]
): PublicPlayer[] {
  return players.map((p) => ({
    id: p.id,
    name: p.name,
    score: p.score,
    connected: p.connected,
  }));
}

function normalizeScores(
  scores: TurnScore[],
  players: PublicPlayer[]
): TurnScore[] {
  return scores.map((s) => {
    if (s.player) return s;
    const found = players.find((p) => p.id === s.playerId);
    return { player: found?.name ?? "Unknown", points: s.points };
  });
}

export function SocketProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const listenersAttached = useRef(false);
  const knownConnectedIds = useRef<Set<string>>(new Set());
  const skipPlayerDiff = useRef(true);

  const setAuth = useAuthStore((s) => s.setAuth);
  const setPlayerId = useAuthStore((s) => s.setPlayerId);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const setRoomId = useRoomStore((s) => s.setRoomId);
  const setHolderId = useRoomStore((s) => s.setHolderId);
  const setPlayers = useRoomStore((s) => s.setPlayers);
  const setPhase = useRoomStore((s) => s.setPhase);
  const setGameStarted = useRoomStore((s) => s.setGameStarted);
  const resetRoom = useRoomStore((s) => s.reset);
  const roomId = useRoomStore((s) => s.roomId);

  const gameActions = useGameStore.getState;
  const addMessage = useChatStore((s) => s.addMessage);
  const clearMessages = useChatStore((s) => s.clearMessages);
  const canvasActions = useCanvasStore.getState;

  const setConnected = useUIStore((s) => s.setConnected);
  const setConnecting = useUIStore((s) => s.setConnecting);
  const setError = useUIStore((s) => s.setError);
  const setShowRejoinModal = useUIStore((s) => s.setShowRejoinModal);
  const setShowLeaveConfirm = useUIStore((s) => s.setShowLeaveConfirm);

  const handleLeave = useCallback(() => {
    const id = useRoomStore.getState().roomId;

    let finished = false;
    const finishLeave = () => {
      if (finished) return;
      finished = true;
      clearSession();
      clearAuth();
      resetRoom();
      gameActions().resetGame();
      canvasActions().reset();
      clearMessages();
      setShowRejoinModal(false);
      setShowLeaveConfirm(false);
      knownConnectedIds.current = new Set();
      skipPlayerDiff.current = true;
      navigate("/");
    };

    if (!id) {
      finishLeave();
      return;
    }

    const socket = getSocket();
    socket.emit("leave-room", { roomId: id }, () => {
      finishLeave();
    });

    setTimeout(finishLeave, 2000);
  }, [clearAuth, resetRoom, clearMessages, navigate, setShowRejoinModal, setShowLeaveConfirm]);

  const requestLeave = useCallback(() => {
    setShowLeaveConfirm(true);
  }, [setShowLeaveConfirm]);

  const syncPlayerId = useCallback(
    (players: PublicPlayer[], name: string) => {
      const me = players.find((p) => p.name === name);
      if (me) setPlayerId(me.id);
    },
    [setPlayerId]
  );

  useEffect(() => {
    const socket = getSocket();

    if (listenersAttached.current) return;
    listenersAttached.current = true;

    const syncConnectionState = () => {
      const isConnected = socket.connected;
      setConnected(isConnected);
      setConnecting(!isConnected);
      if (isConnected) {
        setError(null);
      }
    };

    syncConnectionState();

    const onConnect = () => {
      setConnected(true);
      setConnecting(false);
      setError(null);

      const session = getSession();
      const currentRoomId = useRoomStore.getState().roomId;
      if (session && !currentRoomId) {
        setAuth(session.name, session.password);
        setShowRejoinModal(true, session);
      }
    };

    const onDisconnect = () => {
      setConnected(false);
      setConnecting(true);
    };

    const onReconnect = () => {
      setConnected(true);
      setConnecting(false);
      setError(null);
    };

    const onReconnectAttempt = () => {
      setConnected(false);
      setConnecting(true);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.io.on("reconnect", onReconnect);
    socket.io.on("reconnect_attempt", onReconnectAttempt);

    const trackPlayerChanges = (players: PublicPlayer[]) => {
      const { playerId, name } = useAuthStore.getState();
      const myId =
        playerId ?? players.find((p) => p.name === name)?.id ?? null;
      const currentIds = new Set(
        players.filter((p) => p.connected).map((p) => p.id)
      );

      if (skipPlayerDiff.current) {
        knownConnectedIds.current = currentIds;
        skipPlayerDiff.current = false;
        return;
      }

      for (const player of players) {
        if (
          player.connected &&
          !knownConnectedIds.current.has(player.id) &&
          player.id !== myId
        ) {
          void playGameSound("playerJoin");
        }
      }

      for (const id of knownConnectedIds.current) {
        if (!currentIds.has(id) && id !== myId) {
          void playGameSound("playerLeave");
        }
      }

      knownConnectedIds.current = currentIds;
    };

    const resetPlayerTracking = () => {
      knownConnectedIds.current = new Set();
      skipPlayerDiff.current = true;
    };

    socket.on("room-created", ({ roomId: id }) => {
      const { name, password } = useAuthStore.getState();
      resetPlayerTracking();
      setRoomId(id);
      saveSession({ roomId: id, name, password });
      navigate(`/room/${id}`);
    });

    socket.on("room-joined", ({ roomId: id }) => {
      const { name, password } = useAuthStore.getState();
      resetPlayerTracking();
      setRoomId(id);
      saveSession({ roomId: id, name, password });
      setShowRejoinModal(false);
      setShowLeaveConfirm(false);
      if (window.location.pathname !== `/room/${id}`) {
        navigate(`/room/${id}`);
      }
    });

    socket.on("join-error", (message) => {
      setError(message);
      if (useUIStore.getState().showRejoinModal) {
        clearSession();
        setShowRejoinModal(false);
      setShowLeaveConfirm(false);
      }
    });

    socket.on("session-replaced", () => {
      clearSession();
      clearAuth();
      resetRoom();
      gameActions().resetGame();
      canvasActions().reset();
      clearMessages();
      setError("You joined from another tab or device.");
      navigate("/");
    });

    socket.on("kick-error", (message) => setError(message));
    socket.on("game-error", (message) => setError(message));

    socket.on("kicked", () => {
      setError("You were kicked from the room.");
      handleLeave();
    });

    socket.on("players-update", (players) => {
      const pub = toPublicPlayers(players);
      const name = useAuthStore.getState().name;
      if (name) syncPlayerId(pub, name);
      trackPlayerChanges(pub);
      setPlayers(pub);

      const drawerName = useGameStore.getState().drawerName;
      if (drawerName) {
        const drawer = pub.find((p) => p.name === drawerName);
        if (drawer) {
          gameActions().setDrawer(drawer.id, drawerName);
        }
      }
    });

    socket.on("holder-update", (holderId) => {
      setHolderId(holderId);
    });

    socket.on("game-state", (state) => {
      setPhase(state.phase);
      setGameStarted(state.started);
      gameActions().setFromGameState(state);
      if (state.phase === "RESULT" && state.resultEndsAt) {
        gameActions().setResultEndsAt(state.resultEndsAt);
      }
    });

    socket.on("game-started", ({ round }) => {
      setGameStarted(true);
      setPhase("CHOOSING");
      gameActions().setRound(round);
      gameActions().resetTurn();
      canvasActions().clearHistory();
    });

    socket.on("round-update", ({ round }) => {
      gameActions().setRound(round);
    });

    socket.on("returned-to-lobby", () => {
      setPhase("WAITING");
      setGameStarted(false);
      gameActions().resetGame();
      canvasActions().reset();
    });

    socket.on("game-restarted", () => {
      setPhase("WAITING");
      setGameStarted(false);
      useGameStore.setState({
        gameOver: false,
        winner: null,
        finalLeaderboard: [],
        round: 1,
      });
      gameActions().resetTurn();
      canvasActions().clearHistory();
    });

    socket.on("drawer-word", ({ word }) => {
      gameActions().setDrawerWord(word);
    });

    socket.on("drawer-update", ({ drawer }) => {
      const players = useRoomStore.getState().players;
      const drawerPlayer = players.find((p) => p.name === drawer);
      gameActions().setDrawer(drawerPlayer?.id ?? null, drawer);
    });

    socket.on("choose-phase-started", ({ drawer, round, time, chooseEndsAt }) => {
      setPhase("CHOOSING");
      setGameStarted(true);
      useGameStore.setState({ gameOver: false, winner: null, finalLeaderboard: [] });
      gameActions().setRound(round);
      const players = useRoomStore.getState().players;
      const drawerPlayer = players.find((p) => p.name === drawer);
      gameActions().setDrawer(drawerPlayer?.id ?? null, drawer);
      gameActions().setDrawerWord("");
      gameActions().setHintDisplay("");
      gameActions().setWordChoices([], time);
      gameActions().setAllGuessed(false);
      gameActions().setChooseEndsAt(chooseEndsAt ?? Date.now() + time * 1000);
      canvasActions().clearHistory();
    });

    socket.on("choose-word", ({ choices, time }) => {
      setPhase("CHOOSING");
      setGameStarted(true);
      useGameStore.setState({ gameOver: false, winner: null, finalLeaderboard: [] });
      gameActions().setDrawerWord("");
      gameActions().setWordChoices(choices, time);
      gameActions().setChooseEndsAt(Date.now() + time * 1000);
      canvasActions().clearHistory();
    });

    socket.on("drawing-started", ({ duration, hintDisplay, mask }) => {
      setPhase("DRAWING");
      gameActions().setGuessedPlayers([]);
      gameActions().setAllGuessed(false);
      gameActions().setDrawDuration(duration);
      gameActions().setDrawEndsAt(Date.now() + duration * 1000);
      const display = hintDisplay ?? mask;
      if (display) {
        gameActions().setHintDisplay(display);
      }
      canvasActions().clearHistory();
      void playGameSound("drawTimerStart");
    });

    socket.on("word-mask", ({ mask }) => {
      gameActions().setHintDisplay(mask);
    });

    socket.on("hint-update", ({ hintDisplay, reveal }) => {
      if (hintDisplay) {
        gameActions().setHintDisplay(hintDisplay);
        return;
      }
      if (reveal) {
        gameActions().setHintReveal(reveal);
      }
    });

    socket.on("chat-message", ({ type, from, message, sticker, senderRole }) => {
      addMessage({ type, from, message, sticker, senderRole });
      if (type === "system" && message.endsWith(GUESS_SYSTEM_SUFFIX)) {
        void playGameSound("correctGuess");
      }
    });

    socket.on("guessed-players-update", ({ guessedPlayers }) => {
      gameActions().setGuessedPlayers(guessedPlayers);
    });

    socket.on("leaderboard-update", (leaderboard) => {
      const players = useRoomStore.getState().players;
      if (!players.length) return;

      const updated = players.map((p) => {
        const entry = leaderboard.find((l) => l.id === p.id);
        return entry ? { ...p, score: entry.score } : p;
      });
      setPlayers(updated);
    });

    socket.on("all-players-guessed", () => {
      gameActions().setAllGuessed(true);
    });

    socket.on("turn-ended", ({ word, scores }) => {
      setPhase("RESULT");
      const players = useRoomStore.getState().players;
      gameActions().setTurnEnded(word, normalizeScores(scores, players));
      gameActions().setResultEndsAt(Date.now() + 5000);
      canvasActions().clearHistory();
      void playGameSound("turnEnd");
    });

    socket.on("drawer-skipped", () => {
      setPhase("RESULT");
      gameActions().setDrawerSkipped(true);
      gameActions().setGuessedPlayers([]);
      gameActions().setResultEndsAt(Date.now() + 5000);
      canvasActions().clearHistory();
    });

    socket.on("game-ended", ({ winner, leaderboard }) => {
      setPhase("WAITING");
      setGameStarted(false);
      gameActions().setGameEnded(winner, leaderboard);
    });

    socket.on("drawing-history", (history) => {
      canvasActions().setHistory(history);
    });

    socket.on("start-stroke", (stroke) => {
      canvasActions().addStroke(stroke);
    });

    socket.on("stroke-point", (point) => {
      canvasActions().appendPoint(point);
    });

    socket.on("clear-canvas", () => {
      canvasActions().clearHistory();
    });

    socket.on("canvas-cleared", () => {
      canvasActions().clearHistory();
    });

    socket.on("color-changed", (color) => {
      canvasActions().setColor(color);
    });

    socket.on("brush-size-changed", (size) => {
      canvasActions().setBrushSize(size);
    });

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.io.off("reconnect", onReconnect);
      socket.io.off("reconnect_attempt", onReconnectAttempt);
      socket.removeAllListeners();
      listenersAttached.current = false;
    };
  }, [
    navigate,
    handleLeave,
    setAuth,
    setPlayerId,
    setRoomId,
    setHolderId,
    setPlayers,
    setPhase,
    setGameStarted,
    addMessage,
    setConnected,
    setConnecting,
    setError,
    setShowRejoinModal,
    syncPlayerId,
    roomId,
  ]);

  // Rejoin on reconnect when already in a room
  useEffect(() => {
    const socket = getSocket();
    const onReconnect = () => {
      const session = getSession();
      const { name, password } = useAuthStore.getState();
      if (session && name && password && roomId) {
        emit("join-room", {
          roomId: session.roomId,
          name: session.name,
          password: session.password,
        });
      }
    };
    socket.io.on("reconnect", onReconnect);
    return () => {
      socket.io.off("reconnect", onReconnect);
    };
  }, [roomId]);

  const createRoom = useCallback((name: string, password: string) => {
    setAuth(name, password);
    setError(null);
    emit("create-room", { name, password });
  }, [setAuth, setError]);

  const joinRoom = useCallback(
    (id: string, name: string, password: string) => {
      setAuth(name, password);
      setError(null);
      emit("join-room", { roomId: id, name, password });
    },
    [setAuth, setError]
  );

  const kickPlayer = useCallback((targetName: string) => {
    const id = useRoomStore.getState().roomId;
    if (!id) return;
    emit("kick-player", { roomId: id, targetName });
  }, []);

  const startGame = useCallback(() => {
    const id = useRoomStore.getState().roomId;
    if (!id) return;
    emit("start-game", { roomId: id });
  }, []);

  const returnToLobby = useCallback(() => {
    const id = useRoomStore.getState().roomId;
    if (!id) return;
    emit("return-to-lobby", { roomId: id });
  }, []);

  const restartGame = useCallback(() => {
    const id = useRoomStore.getState().roomId;
    if (!id) return;
    emit("restart-game", { roomId: id });
  }, []);

  const chooseWord = useCallback((word: string) => {
    const id = useRoomStore.getState().roomId;
    if (!id) return;
    gameActions().setDrawerWord(word);
    emit("choose-word", { roomId: id, word });
  }, []);

  const sendChat = useCallback((message: string) => {
    const id = useRoomStore.getState().roomId;
    if (!id || !message.trim()) return;
    emit("chat-message", { roomId: id, message: message.trim() });
  }, []);

  const sendSticker = useCallback((stickerId: string) => {
    const id = useRoomStore.getState().roomId;
    if (!id || !stickerId) return;
    emit("chat-sticker", { roomId: id, sticker: stickerId });
  }, []);

  const rejoin = useCallback(() => {
    const session = useUIStore.getState().pendingSession ?? getSession();
    if (!session) return;
    setAuth(session.name, session.password);
    emit("join-room", {
      roomId: session.roomId,
      name: session.name,
      password: session.password,
    });
  }, [setAuth]);

  const leave = requestLeave;
  const confirmLeave = handleLeave;

  return (
    <SocketContext.Provider
      value={{
        createRoom,
        joinRoom,
        kickPlayer,
        startGame,
        restartGame,
        returnToLobby,
        chooseWord,
        sendChat,
        sendSticker,
        rejoin,
        leave,
        confirmLeave,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}
