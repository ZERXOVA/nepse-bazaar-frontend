import { ArrowDownLeft, ArrowUpRight, Banknote, RotateCcw, ShoppingCart, TrendingUp, Wallet } from "lucide-react";
import { money } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { WalletTransaction } from "@/types";

const KINDS: Record<string, [string, React.ElementType, string]> = {
  BUY: ["BUY", ShoppingCart, "bg-light text-dark"],
  SELL: ["SELL", TrendingUp, "bg-negative/10 text-negative"],
  DEPOSIT: ["Deposit", ArrowDownLeft, "bg-blue-50 text-blue-700"],
  WITHDRAW: ["Withdraw", ArrowUpRight, "bg-amber-100 text-amber-800"],
  INITIAL: ["Opening balance", Wallet, "bg-line text-ink"],
  RESET: ["Reset", RotateCcw, "bg-line text-ink"],
};
const kind = (type: string) => KINDS[type] ?? [type, Banknote, "bg-line text-ink"];

export function TypeBadge({ type }: { type: string }) {
  const [text, , tone] = kind(type);
  return <span className={cn("inline-block rounded-md px-2.5 py-0.5 text-xs font-bold", tone)}>{text}</span>;
}

export function TypeIcon({ type }: { type: string }) {
  const [, Icon, tone] = kind(type);
  return <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-xl", tone)}><Icon className="size-5" /></span>;
}

/** Buys show no minus sign: the badge already says money was spent. */
export function Amount({ t }: { t: WalletTransaction }) {
  const value = Number(t.amount);
  const sign = t.type === "BUY" ? "" : value > 0 ? "+" : value < 0 ? "−" : "";
  return (
    <span className={cn("font-mono font-semibold", t.type === "SELL" ? "text-negative" : t.type === "BUY" && "text-primary")}>
      {sign}{money(Math.abs(value))}
    </span>
  );
}
