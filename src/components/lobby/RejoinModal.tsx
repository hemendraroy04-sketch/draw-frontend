import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { useUIStore } from "../../stores/useUIStore";
import { useSocket } from "../../hooks/useSocket";

export function RejoinModal() {
  const show = useUIStore((s) => s.showRejoinModal);
  const session = useUIStore((s) => s.pendingSession);
  const { rejoin, leave } = useSocket();

  if (!session) return null;

  return (
    <Modal open={show} title="Welcome back">
      <p className="text-muted text-sm mb-6">
        Rejoin room <span className="font-display font-semibold text-primary">{session.roomId}</span> as{" "}
        <span className="text-primary font-display font-semibold">{session.name}</span>?
      </p>
      <div className="flex gap-3">
        <Button variant="ghost" className="flex-1" onClick={leave}>
          Leave
        </Button>
        <Button className="flex-1" onClick={rejoin}>
          Rejoin
        </Button>
      </div>
    </Modal>
  );
}
