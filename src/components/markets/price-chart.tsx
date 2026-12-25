"use client";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { useQuery } from "@tanstack/react-query";
import { AreaSeries, CandlestickSeries, createChart, HistogramSeries, LineSeries } from "lightweight-charts";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Empty, Query } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { getHistory, getOhlc } from "@/lib/api/market";
import { num } from "@/lib/formatters";
import type { HistoryPoint, Ohlc } from "@/types";

const RANGES = [["1W", 7], ["1M", 30], ["3M", 91], ["6M", 182], ["1Y", 366], ["3Y", 1100]] as const;

const INDICATORS = [["ema9", "EMA 9"], ["ema21", "EMA 21"], ["volume", "Volume"]] as const;

/** Indicator for display only. It is not used for any order. */
function ema(rows: Ohlc[], period: number) {
  if (rows.length < period) return [];
  const k = 2 / (period + 1);
  let value = rows.slice(0, period).reduce((sum, r) => sum + r.close, 0) / period;
  return rows.slice(period - 1).map((r, i) => {
    if (i) value = r.close * k + value * (1 - k);
    return { time: r.date, value };
  });
}

function Chart({ rows, volumes }: { rows: Ohlc[]; volumes: HistoryPoint[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [days, setDays] = useState(91);
  const [type, setType] = useState<"candle" | "line">("line");
  const [indicators, setIndicators] = useState<string[]>([]);
  const [hover, setHover] = useState<Ohlc | null>(null);

  useEffect(() => {
    if (!box.current) return;
    const chart = createChart(box.current, {
      autoSize: true,
      layout: { textColor: "#5f7268", background: { color: "#ffffff" } },
      grid: { vertLines: { color: "#f0f4f1" }, horzLines: { color: "#f0f4f1" } },
      rightPriceScale: { borderColor: "#e5ece7" },
      timeScale: { borderColor: "#e5ece7" },
    });
    if (type === "candle") {
      chart.addSeries(CandlestickSeries, {
        upColor: "#15965d", downColor: "#c93d47", wickUpColor: "#15965d", wickDownColor: "#c93d47", borderVisible: false,
      }).setData(rows.map(({ date, ...r }) => ({ time: date, ...r })));
    } else {
      chart.addSeries(AreaSeries, {
        lineColor: "#15965d", lineWidth: 2, topColor: "rgba(21,150,93,0.35)", bottomColor: "rgba(21,150,93,0.02)",
      }).setData(rows.map((r) => ({ time: r.date, value: r.close })));
    }
    if (indicators.includes("ema9")) chart.addSeries(LineSeries, { color: "#2563eb", lineWidth: 1, title: "EMA 9" }).setData(ema(rows, 9));
    if (indicators.includes("ema21")) chart.addSeries(LineSeries, { color: "#b45309", lineWidth: 1, title: "EMA 21" }).setData(ema(rows, 21));
    if (indicators.includes("volume")) {
      const dates = new Set(rows.map((r) => r.date));
      const volume = chart.addSeries(HistogramSeries, { color: "#a7d9bf", priceScaleId: "", priceFormat: { type: "volume" } });
      volume.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
      volume.setData(volumes.filter((v) => dates.has(v.date)).map((v) => ({ time: v.date, value: v.volume })));
    }

    const last = rows[rows.length - 1].date;
    const from = new Date(new Date(last).getTime() - days * 86_400_000).toISOString().slice(0, 10);
    chart.timeScale().setVisibleRange({ from: rows.find((r) => r.date >= from)?.date ?? rows[0].date, to: last });
    chart.subscribeCrosshairMove((e) => setHover(rows.find((r) => r.date === e.time) ?? null));
    return () => chart.remove();
  }, [rows, volumes, days, type, indicators]);

  const shown = hover ?? rows[rows.length - 1];
  const chip = (active: boolean, text: string, onClick: () => void) => (
    <Button key={text} size="sm" variant={active ? "primary" : "ghost"} aria-pressed={active} onClick={onClick}>{text}</Button>
  );
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap justify-between gap-2">
        <div role="group" aria-label="Time range" className="flex flex-wrap gap-1">
          {RANGES.map(([text, value]) => chip(days === value, text, () => setDays(value)))}
        </div>
        <div role="group" aria-label="Chart type" className="flex gap-1">
          {chip(type === "line", "Line", () => setType("line"))}
          {chip(type === "candle", "Candles", () => setType("candle"))}
          <Menu.Root modal={false}>
            <Menu.Trigger asChild>
              <Button size="sm" variant="outline">Indicators{indicators.length > 0 && ` (${indicators.length})`}<ChevronDown className="size-4" /></Button>
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Content align="end" sideOffset={6} className="z-[60] min-w-40 rounded-xl border border-line bg-card p-1.5 shadow-xl">
                {INDICATORS.map(([id, text]) => (
                  <Menu.CheckboxItem key={id} checked={indicators.includes(id)} onSelect={(e) => e.preventDefault()}
                    onCheckedChange={(on) => setIndicators((list) => (on ? [...list, id] : list.filter((x) => x !== id)))}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-2 text-sm outline-none data-[highlighted]:bg-light">
                    {text}
                    <Menu.ItemIndicator><Check className="size-4 text-primary" /></Menu.ItemIndicator>
                  </Menu.CheckboxItem>
                ))}
              </Menu.Content>
            </Menu.Portal>
          </Menu.Root>
        </div>
      </div>
      <p className="flex flex-wrap gap-x-4 font-mono text-xs">
        <span className="text-muted">{shown.date}</span>
        {(["open", "high", "low", "close"] as const).map((k) => (
          <span key={k} className={shown.close >= shown.open ? "text-primary" : "text-negative"}>
            <span className="capitalize text-muted">{k}</span> {num(shown[k])}
          </span>
        ))}
      </p>
      <div ref={box} className="h-96 w-full" role="img" aria-label="Price chart" />
      <p className="text-xs text-muted">Daily open, high, low and close (not adjusted for bonus or rights shares), updated each evening.</p>
    </div>
  );
}

const NONE: HistoryPoint[] = [];

export function PriceChart({ symbol }: { symbol: string }) {
  const ohlc = useQuery({ queryKey: ["ohlc", symbol], queryFn: () => getOhlc(symbol) });
  const history = useQuery({ queryKey: ["history", symbol], queryFn: () => getHistory(symbol) });
  return (
    <Query query={ohlc} rows={8}>
      {(r) => r.data.length
        ? <Chart key={symbol} rows={r.data} volumes={history.data?.data ?? NONE} />
        : <Empty>No price history for {symbol}.</Empty>}
    </Query>
  );
}
