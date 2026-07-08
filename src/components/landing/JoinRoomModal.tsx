import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { useSocket } from "../../hooks/useSocket";

interface JoinRoomModalProps {
  open: boolean;
  onClose: () => void;
  name: string;
  password: string;
}

export function JoinRoomModal({ open, onClose, name, password }: JoinRoomModalProps) {
  const [roomCode, setRoomCode] = useState("");
  const { joinRoom } = useSocket();

  const handleJoin = () => {
    if (!roomCode.trim() || !name.trim()) return;
    joinRoom(roomCode.trim(), name.trim(), password);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Join Room">
      <div className="space-y-4">
        <Input
          label="Room Code"
          placeholder="Enter 6-digit code"
          value={roomCode}
          onChange={(e) => setRoomCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          maxLength={6}
          autoFocus
        />
        <Button
          className="w-full"
          onClick={handleJoin}
          disabled={roomCode.length < 6 || !name.trim()}
        >
          Join Room
        </Button>
      </div>
    </Modal>
  );
}
