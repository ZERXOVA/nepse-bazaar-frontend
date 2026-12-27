"use client";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronDown, Search, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Empty, Query, Updated } from "@/components/shared/states";
import { StockLogo } from "@/components/shared/stock-logo";
import { Details } from "@/components/shared/values";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api/client";
import { int, money, num } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { Market } from "@/types";

interface StockOption { symbol: string; name: string; sector: string | null }
interface Prediction {
  direction: "UP" | "DOWN"; up_probability: number; data_date: string; old_data: boolean;
  close: number; ema9: number; ema21: number; rsi: number; volume: number; volume_vs_average: number;
  model: { accuracy: number; baseline_accuracy: number; trained_until: string; test_from: string };
}

const getPredictionStocks = () => api.get<Market<StockOption[]>>("predictions/stocks/");
const getPrediction = (symbol: string) => api.get<Market<Prediction>>(`predictions/${encodeURIComponent(symbol)}/`);
const percent = (value: number) => `${(value * 100).toFixed(1)}%`;

/** Searchable dropdown. Works with mouse, touch and keyboard. */
function StockSelect({ stocks, value, onChange }:
  { stocks: StockOption[]; value: StockOption | null; onChange: (stock: StockOption) => void }) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const term = text.trim().toLowerCase();
  const matches = stocks
    .filter((s) => `${s.symbol} ${s.name} ${s.sector ?? ""}`.toLowerCase().includes(term))
    .sort((a, b) => Number(b.symbol.toLowerCase().startsWith(term)) - Number(a.symbol.toLowerCase().startsWith(term)));

  useEffect(() => {
    if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);

  const show = () => {
    setText("");
    setActive(Math.max(0, stocks.findIndex((s) => s.symbol === value?.symbol)));
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  const pick = (stock: StockOption) => {
    onChange(stock);
    close();
  };

  return (
    <div className="relative max-w-xl" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <span id={`${id}-label`} className="mb-1 block text-sm font-medium">Stock</span>
      <button ref={trigger} type="button" aria-haspopup="listbox" aria-expanded={open} aria-describedby={`${id}-label`}
        onMouseDown={(e) => e.preventDefault()} onClick={() => (open ? close() : show())}
        className={cn("flex h-16 w-full items-center gap-3 rounded-2xl border border-line bg-card px-3 text-left shadow-sm transition hover:border-primary",
          open && "border-primary ring-4 ring-light")}>
        {value ? <StockLogo symbol={value.symbol} className="size-10" /> : (
          <span className="grid size-10 place-items-center rounded-lg bg-light text-dark"><Search className="size-5" /></span>
        )}
        <span className="min-w-0 flex-1">
          <span className={cn("block font-semibold", value && "font-mono")}>{value?.symbol ?? "Select a stock"}</span>
          <span className="block truncate text-xs text-muted">{value?.name ?? "Search by symbol, company or sector"}</span>
        </span>
        <ChevronDown className={cn("size-5 text-muted transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 rounded-2xl border border-line bg-card p-2 shadow-xl">
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input autoFocus role="combobox" aria-label="Search stocks" aria-expanded aria-controls={`${id}-list`}
              aria-activedescendant={matches[active] ? `${id}-${active}` : undefined} autoComplete="off"
              placeholder="Type to search…" value={text}
              className="h-10 w-full rounded-xl border border-line bg-bg pl-9 pr-3 text-sm focus:border-primary"
              onChange={(e) => { setText(e.target.value); setActive(0); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive(Math.max(0, Math.min(matches.length - 1, active + (e.key === "ArrowDown" ? 1 : -1))));
                } else if (e.key === "Enter" && matches[active]) {
                  e.preventDefault();
                  pick(matches[active]);
                } else if (e.key === "Escape") close();
              }} />
          </div>
          <ul id={`${id}-list`} role="listbox" aria-label="Stocks" className="mt-2 max-h-72 space-y-0.5 overflow-y-auto"
            onMouseDown={(e) => e.preventDefault()}>
            {matches.map((s, i) => {
              const selected = s.symbol === value?.symbol;
              return (
                <li key={s.symbol} id={`${id}-${i}`} role="option" aria-selected={selected}
                  onClick={() => pick(s)} onMouseMove={() => setActive(i)}
                  className={cn("flex cursor-pointer items-center gap-3 rounded-xl border border-transparent px-2 py-2.5",
                    selected && "border-primary bg-light", i === active && (selected ? "ring-2 ring-primary/30" : "border-line bg-light/60"))}>
                  <StockLogo symbol={s.symbol} className="size-9" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-sm font-semibold">{s.symbol}</span>
                    <span className="block truncate text-xs text-muted">{s.name}</span>
                  </span>
                  {s.sector && <span className="hidden rounded-full bg-bg px-2 py-0.5 text-[11px] text-muted sm:block">{s.sector}</span>}
                  <Check aria-hidden className={cn("size-4 text-primary", !selected && "invisible")} />
                </li>
              );
            })}
            {!matches.length && <li className="py-4 text-center text-sm text-muted">No matching stock.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

function Result({ symbol }: { symbol: string }) {
  const prediction = useQuery({ queryKey: ["prediction", symbol], queryFn: () => getPrediction(symbol) });
  return (
    <Query query={prediction} rows={6}>
      {({ data: p, last_updated, stale }) => {
        const up = p.direction === "UP";
        const Icon = up ? TrendingUp : TrendingDown;
        const score = up ? p.up_probability : 1 - p.up_probability;
        return (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card title={`Next trading day after ${p.data_date}`}>
              <div className={cn("flex items-center gap-4 rounded-2xl p-5", up ? "bg-light text-dark" : "bg-negative/10 text-negative")}>
                <Icon aria-hidden className="size-12" />
                <div>
                  <p className="text-4xl font-bold">{p.direction}</p>
                  <p className="text-sm">Model score {percent(score)}</p>
                </div>
              </div>
              <div className="mt-4 flex justify-between text-xs font-medium">
                <span className="text-primary">UP {percent(p.up_probability)}</span>
                <span className="text-negative">DOWN {percent(1 - p.up_probability)}</span>
              </div>
              <div aria-hidden className="mt-1 h-2 overflow-hidden rounded-full bg-negative/70">
                <div className="h-full bg-primary" style={{ width: percent(p.up_probability) }} />
              </div>
              {/* <p className="mt-4 rounded-xl bg-amber-100 p-3 text-xs text-amber-900">
                Educational estimate, not financial advice. In testing since {p.model.test_from}, the model was right{" "}
                {percent(p.model.accuracy)} of the time. Always guessing one direction scored {percent(p.model.baseline_accuracy)}.
                {" "}DOWN includes an unchanged price.
              </p> */}
              {p.old_data && <p className="mt-2 text-xs text-negative">This stock has no recent price data.</p>}
              <div className="mt-3"><Updated at={last_updated} stale={stale} /></div>
            </Card>
            <Card title="Indicators used">
              <Details items={[
                ["Close", money(p.close)], ["EMA 9", num(p.ema9)], ["EMA 21", num(p.ema21)], ["RSI (14)", num(p.rsi)],
                ["Volume", int(p.volume)], ["Volume vs 20-day average", `${num(p.volume_vs_average)}×`],
                ["Model trained until", p.model.trained_until],
              ]} />
            </Card>
          </div>
        );
      }}
    </Query>
  );
}

export default function Page() {
  const [stock, setStock] = useState<StockOption | null>(null);
  const stocks = useQuery({ queryKey: ["prediction-stocks"], queryFn: getPredictionStocks });
  return (
    <>
      <Card title="Next-day direction prediction">
        <p className="mb-4 text-sm text-muted">A Random Forest looks at price, EMA 9, EMA 21, RSI and volume.</p>
        <Query query={stocks} rows={2}>
          {({ data }) => <StockSelect stocks={data} value={stock} onChange={setStock} />}
        </Query>
      </Card>
      {stock ? <Result key={stock.symbol} symbol={stock.symbol} /> : <Card><Empty>Choose a stock to see its prediction.</Empty></Card>}
    </>
  );
}
