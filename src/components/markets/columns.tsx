import Link from "next/link";
import type { Column } from "@/components/shared/data-table";
import { Change } from "@/components/shared/values";
import { StockLogo } from "@/components/shared/stock-logo";
import { WatchButton } from "@/components/shared/watch-button";
import { buttonVariants } from "@/components/ui/button";
import { int, num } from "@/lib/formatters";
import type { Stock } from "@/types";

export const stockHref = (symbol: string) => `/dashboard/markets/${encodeURIComponent(symbol)}`;

export function StockName({ symbol, name, logo = true }: { symbol: string; name?: string; logo?: boolean }) {
  return (
    <Link href={stockHref(symbol)} className="inline-flex items-center gap-2 text-left hover:text-primary">
      {logo && <StockLogo symbol={symbol} />}
      <span className="min-w-0">
        <span className="font-mono font-semibold">{symbol}</span>
        {name && <span className="block max-w-56 truncate text-xs font-normal text-muted">{name}</span>}
      </span>
    </Link>
  );
}

export function TradeLinks({ symbol }: { symbol: string }) {
  const href = (side: string) => `/dashboard/trading?symbol=${encodeURIComponent(symbol)}&side=${side}`;
  return (
    <span className="inline-flex gap-2">
      <Link href={href("BUY")} className={buttonVariants({ size: "sm", className: "font-bold" })}>BUY</Link>
      <Link href={href("SELL")} className={buttonVariants({ size: "sm", variant: "danger", className: "font-bold" })}>SELL</Link>
    </span>
  );
}

export const stockColumns: Column<Stock>[] = [
  { title: "Stock", cell: (s) => <StockName symbol={s.symbol} name={s.name} />, sort: (s) => s.symbol },
  { title: "LTP", cell: (s) => <span className="font-mono">{num(s.ltp)}</span>, sort: (s) => Number(s.ltp) },
  { title: "Change", cell: (s) => <Change value={s.change} />, sort: (s) => Number(s.change) },
  { title: "Change %", cell: (s) => <Change value={s.percent_change} suffix="%" />, sort: (s) => Number(s.percent_change) },
  { title: "Volume", cell: (s) => <span className="font-mono">{int(s.volume)}</span>, sort: (s) => Number(s.volume) },
  { title: "Watch", cell: (s) => <WatchButton symbol={s.symbol} /> },
];
