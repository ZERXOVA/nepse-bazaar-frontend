"use client";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/utils";

export interface Option { value: string; label: string; hint?: string; icon?: React.ReactNode; tone?: "buy" | "sell" }

/** A styled dropdown for choosing one value. */
export function SelectMenu({ label, value, options, onChange }:
  { label: string; value: string; options: Option[]; onChange: (value: string) => void }) {
  const id = useId();
  const current = options.find((o) => o.value === value) ?? options[0];
  const chip = (o: Option) => o.icon && (
    <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-lg",
      o.tone === "sell" ? "bg-negative/10 text-negative" : "bg-light text-dark")}>{o.icon}</span>
  );
  return (
    <div className="min-w-0 space-y-1">
      <span id={id} className="block text-sm font-medium">{label}</span>
      <Menu.Root modal={false}>
        <Menu.Trigger aria-describedby={id}
          className={cn("group flex h-11 w-full items-center gap-2 rounded-xl border bg-card px-2 text-left text-sm font-semibold shadow-sm transition-colors data-[state=open]:ring-4",
            current?.tone === "sell" ? "border-negative/40 text-negative hover:border-negative data-[state=open]:ring-negative/10"
              : "border-line hover:border-primary data-[state=open]:border-primary data-[state=open]:ring-light")}>
          {current && chip(current)}
          <span className="min-w-0 flex-1 truncate">{current?.label}</span>
          <ChevronDown className="size-4 text-muted transition-transform group-data-[state=open]:rotate-180" />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content align="start" sideOffset={6}
            className="z-[60] max-h-(--radix-dropdown-menu-content-available-height) w-(--radix-dropdown-menu-trigger-width) min-w-48 overflow-y-auto rounded-xl border border-line bg-card p-1.5 shadow-xl">
            <Menu.RadioGroup value={value} onValueChange={onChange}>
              {options.map((o) => (
                <Menu.RadioItem key={o.value} value={o.value}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm outline-none data-[highlighted]:bg-bg data-[state=checked]:bg-light">
                  {chip(o)}
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{o.label}</span>
                    {o.hint && <span className="block text-xs text-muted">{o.hint}</span>}
                  </span>
                  <Menu.ItemIndicator><Check className="size-4 text-primary" /></Menu.ItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
    </div>
  );
}
