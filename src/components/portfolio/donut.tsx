"use client";
import { useState } from "react";
import { StockLogo } from "@/components/shared/stock-logo";
import { money, num } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const COLOURS = ["#15965d", "#6d5df6", "#c084e8", "#e5484d", "#5f7268"];

/** Doughnut with rounded, spaced slices. Hover, tap or tab to a stock to see its figures. */
export function Donut({ rows: sorted }: { rows: { symbol: string; value: string | number; percent: string | number }[] }) {
  const [active, setActive] = useState<string | null>(null);
  const many = sorted.length > 1;
  // Very small holdings are drawn a little larger so they can still be seen and hovered.
  const floor = Math.min(7, 100 / sorted.length);
  const drawn = sorted.map((r) => Math.max(Number(r.percent), floor));
  const total = drawn.reduce((sum, v) => sum + v, 0);
  const shares = drawn.map((v) => (v / total) * 100);
  const width = Math.min(4.5, 50 / sorted.length);
  const space = many ? width + 1.2 : 0; // round ends stick out by half the width on each side
  const current = sorted.find((r) => r.symbol === active);
  const invested = sorted.reduce((sum, r) => sum + Number(r.value), 0);
  const events = (symbol: string) => ({
    onMouseEnter: () => setActive(symbol), onMouseLeave: () => setActive(null),
    onFocus: () => setActive(symbol), onBlur: () => setActive(null), onClick: () => setActive(symbol),
  });

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative size-52 shrink-0">
        <svg viewBox="0 0 42 42" className="size-full -rotate-90">
          {sorted.map((r, i) => {
            const start = shares.slice(0, i).reduce((sum, v) => sum + v, 0);
            const length = Math.max(shares[i] - space, 0.01);
            return (
              <circle key={r.symbol} cx="21" cy="21" r="17" fill="none" stroke={COLOURS[i % COLOURS.length]}
                strokeWidth={active === r.symbol ? width + 1.5 : width} strokeLinecap={many ? "round" : "butt"}
                pathLength={100} strokeDasharray={`${length} ${100 - length}`} strokeDashoffset={-(start + space / 2)}
                pointerEvents="stroke" {...events(r.symbol)}
                className={cn("cursor-pointer transition-all", active && active !== r.symbol && "opacity-35")}>
                <title>{`${r.symbol}: ${num(r.percent)}%`}</title>
              </circle>
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <p className="text-xs text-muted">{current ? current.symbol : "Total value"}</p>
          <p className="font-mono text-sm font-bold">{money(current ? current.value : invested)}</p>
          {current && <p className="text-xs font-semibold text-primary">{num(current.percent)}%</p>}
        </div>
      </div>
      <ul className="max-h-60 w-full min-w-0 overflow-y-auto">
        {sorted.map((r, i) => (
          <li key={r.symbol}>
            <button type="button" {...events(r.symbol)}
              className={cn("flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm", active === r.symbol && "bg-light")}>
              <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: COLOURS[i % COLOURS.length] }} />
              {r.symbol === "Others" ? <span aria-hidden className="size-6 shrink-0" /> : <StockLogo symbol={r.symbol} className="size-6" />}
              <span className="min-w-0 flex-1 font-mono font-semibold">{r.symbol}</span>
              <span className="font-mono">{num(r.percent)}%</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
