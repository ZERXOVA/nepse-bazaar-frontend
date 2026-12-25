import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";

export function Dialog({ open, onClose, title, description, children }:
  { open: boolean; onClose: () => void; title: string; description?: string; children: React.ReactNode }) {
  return (
    <D.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-40 bg-ink/40" />
        <D.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-card p-5 shadow-xl">
          <D.Title className="pr-8 text-lg font-semibold">{title}</D.Title>
          <D.Description className={description ? "mt-1 text-sm text-muted" : "sr-only"}>{description ?? title}</D.Description>
          <D.Close aria-label="Close" className="absolute right-3 top-3 rounded-lg p-1.5 hover:bg-light"><X className="size-4" /></D.Close>
          <div className="mt-4">{children}</div>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
