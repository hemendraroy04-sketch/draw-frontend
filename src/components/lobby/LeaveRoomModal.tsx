import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { useUIStore } from "../../stores/useUIStore";
import { useSocket } from "../../hooks/useSocket";

export function LeaveRoomModal() {
  const open = useUIStore((s) => s.showLeaveConfirm);
  const setOpen = useUIStore((s) => s.setShowLeaveConfirm);
  const { confirmLeave } = useSocket();

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Leave room?"
      className="max-w-sm"
    >
      <p className="text-sm text-muted mb-6">
        Are you sure you want to leave? You can rejoin later with your room code
        and password.
      </p>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={() => setOpen(false)}>
          No
        </Button>
        <Button
          variant="danger"
          className="!bg-danger !text-white !border-danger hover:!bg-danger/90 shadow-sm"
          onClick={() => {
            setOpen(false);
            confirmLeave();
          }}
        >
          Yes
        </Button>
      </div>
    </Modal>
  );
}
