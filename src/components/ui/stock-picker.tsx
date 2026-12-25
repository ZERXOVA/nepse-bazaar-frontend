"use client";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useId, useState } from "react";
import { StockLogo } from "@/components/shared/stock-logo";
import { Change } from "@/components/shared/values";
import { getStocks } from "@/lib/api/market";
import { num } from "@/lib/formatters";
import { cn } from "@/lib/utils";

/** Search box with a list of matching stocks. Works with mouse, touch and keyboard. */
export function StockPicker({ label, value, onChange, onPick, onEnter, error, readOnly, placeholder = "Symbol or company name" }:
  { label?: string; value: string; onChange: (value: string) => void; onPick?: (symbol: string) => void;
    onEnter?: (text: string) => void; error?: string; readOnly?: boolean; placeholder?: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState(false);
  const [active, setActive] = useState(-1);
  const stocks = useQuery({ queryKey: ["stocks"], queryFn: getStocks });
  const term = typed ? value.trim().toLowerCase() : "";
  const matches = (stocks.data?.data ?? [])
    .filter((s) => s.symbol.toLowerCase().includes(term) || s.name.toLowerCase().includes(term))
    .sort((a, b) => Number(b.symbol.toLowerCase().startsWith(term)) - Number(a.symbol.toLowerCase().startsWith(term))
      || a.symbol.localeCompare(b.symbol))
    .slice(0, 60);
  const show = open && !readOnly;
  const pick = (symbol: string) => {
    onChange(symbol);
    onPick?.(symbol);
    setOpen(false);
    setTyped(false);
  };
  const move = (step: number) => {
    const next = Math.max(0, Math.min(matches.length - 1, active + step));
    setActive(next);
    document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div className="relative min-w-0 space-y-1">
      {label && <label htmlFor={id} className="block text-sm font-medium">{label}</label>}
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input id={id} role="combobox" aria-expanded={show} aria-controls={`${id}-list`} aria-autocomplete="list"
          aria-activedescendant={show && active >= 0 ? `${id}-${active}` : undefined}
          aria-label={label ? undefined : "Search stocks"} aria-invalid={!!error}
          autoComplete="off" readOnly={readOnly} placeholder={placeholder} value={value}
          className={cn("h-11 w-full rounded-xl border border-line bg-card pl-9 pr-3 text-sm shadow-sm hover:border-primary focus:ring-4 focus:ring-light", error && "border-negative")}
          onFocus={(e) => { setOpen(true); setTyped(false); setActive(-1); e.target.select(); }}
          onClick={() => setOpen(true)} onBlur={() => setOpen(false)}
          onChange={(e) => { onChange(e.target.value); setOpen(true); setTyped(true); setActive(-1); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); move(e.key === "ArrowDown" ? 1 : -1); }
            else if (e.key === "Escape" && show) { e.stopPropagation(); setOpen(false); }
            else if (e.key === "Enter") {
              if (show && matches[active]) { e.preventDefault(); pick(matches[active].symbol); }
              else if (onEnter) { e.preventDefault(); setOpen(false); onEnter(value.trim()); }
            }
          }} />
      </div>
      {show && (
        <ul id={`${id}-list`} role="listbox" className="absolute inset-x-0 top-full z-40 max-h-72 min-w-64 overflow-y-auto rounded-xl border border-line bg-card p-1.5 shadow-xl">
          {matches.map((s, i) => (
            <li key={s.symbol} id={`${id}-${i}`} role="option" aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()} onClick={() => pick(s.symbol)} onMouseEnter={() => setActive(i)}
              className={cn("flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm", i === active && "bg-light")}>
              <StockLogo symbol={s.symbol} />
              <span className="min-w-0 flex-1">
                <span className="block font-mono font-semibold">{s.symbol}</span>
                <span className="block truncate text-xs text-muted">{s.name}</span>
              </span>
              <span className="text-right text-xs">
                <span className="block font-mono font-semibold">{num(s.ltp)}</span>
                <Change value={s.percent_change} suffix="%" />
              </span>
            </li>
          ))}
          {!matches.length && <li className="px-2 py-3 text-center text-sm text-muted">{stocks.isPending ? "Loading stocks…" : "No matching stock."}</li>}
        </ul>
      )}
      {error && <p className="text-sm text-negative">{error}</p>}
    </div>
  );
}
