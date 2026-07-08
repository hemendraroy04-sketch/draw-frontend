import { useState } from "react";
import { motion } from "framer-motion";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import { JoinRoomModal } from "../components/landing/JoinRoomModal";
import { useSocket } from "../hooks/useSocket";
import { useUIStore } from "../stores/useUIStore";

export function LandingPage() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showJoin, setShowJoin] = useState(false);
  const { createRoom } = useSocket();
  const connecting = useUIStore((s) => s.connecting);
  const connected = useUIStore((s) => s.connected);

  const canSubmit = name.trim().length > 0 && password.trim().length > 0;

  const handleCreate = () => {
    if (!canSubmit) return;
    createRoom(name.trim(), password);
  };

  return (
    <div className="flex min-h-full items-center justify-center p-4">
      <motion.div
        className="w-full max-w-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center mb-6">
          <img
            src="/banner.png"
            alt="Draw — multiplayer drawing and guessing game"
            className="w-full rounded-2xl shadow-panel ring-1 ring-border/60"
          />
          <p className="text-muted mt-4 text-sm font-display font-medium">
            Multiplayer drawing & guessing game
          </p>
          {connecting && !connected && (
            <p className="text-xs text-primary mt-3 animate-pulse font-display">
              Connecting to server...
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-panel p-6 space-y-4 shadow-panel">
          <Input
            label="Username"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
          />
          <Input
            label="Password"
            type="password"
            placeholder="Used for reconnection"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={32}
          />

          <div className="flex gap-3 pt-2">
            <Button
              className="flex-1"
              size="lg"
              onClick={handleCreate}
              disabled={!canSubmit || !connected}
            >
              Create Room
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              size="lg"
              onClick={() => setShowJoin(true)}
              disabled={!canSubmit || !connected}
            >
              Join Room
            </Button>
          </div>
        </div>
      </motion.div>

      <JoinRoomModal
        open={showJoin}
        onClose={() => setShowJoin(false)}
        name={name.trim()}
        password={password}
      />
    </div>
  );
}
