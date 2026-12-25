import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

export function Confirm({ open, onClose, onConfirm, title, description, action, busy, danger, children }:
  { open: boolean; onClose: () => void; onConfirm: () => void; title: string; description?: string;
    action: string; busy: boolean; danger?: boolean; children?: React.ReactNode }) {
  return (
    <Dialog open={open} onClose={onClose} title={title} description={description}>
      {children}
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>Go back</Button>
        <Button variant={danger ? "danger" : "primary"} disabled={busy} onClick={onConfirm}>{busy ? "Please wait…" : action}</Button>
      </div>
    </Dialog>
  );
}
