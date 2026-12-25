import { useId } from "react";
import { cn } from "@/lib/utils";

const styles = "h-10 w-full rounded-lg border border-line bg-card px-3 text-sm hover:border-primary disabled:opacity-60";

export function Input({ label, error, className, ...props }: React.ComponentProps<"input"> & { label?: string; error?: string }) {
  const id = useId();
  return (
    <div className="space-y-1">
      {label && <label htmlFor={id} className="block text-sm font-medium">{label}</label>}
      <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined}
        className={cn(styles, error && "border-negative", className)} {...props} />
      {error && <p id={`${id}-error`} className="text-sm text-negative">{error}</p>}
    </div>
  );
}
