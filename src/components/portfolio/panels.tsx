"use client";
import { useQuery } from "@tanstack/react-query";
import { BaselineSeries, createChart } from "lightweight-charts";
import { useEffect, useRef } from "react";
import { Empty, Query } from "@/components/shared/states";
import { Donut } from "@/components/portfolio/donut";
import { Card } from "@/components/ui/card";
import { getAllocation } from "@/lib/api/analytics";
import { getMonthly } from "@/lib/api/reports";
import { money, num } from "@/lib/formatters";
import type { Monthly } from "@/types";

/** One point per month. Months without sales are zero, starting one month early so a single month still draws a line. */
function monthSeries(rows: Monthly[]) {
  const values = new Map(rows.map((r) => [r.month, Number(r.realized_pnl)]));
  const months = [...values.keys()].sort();
  const [year, month] = months[0].split("-").map(Number);
  const points: { time: string; value: number }[] = [];
  for (let step = -1; ; step++) {
    const key = new Date(Date.UTC(year, month - 1 + step, 1)).toISOString().slice(0, 7);
    if (key > months[months.length - 1]) return points;
    points.push({ time: `${key}-01`, value: values.get(key) ?? 0 });
  }
}

function PnlChart({ rows }: { rows: Monthly[] }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!box.current) return;
    const monthName = (time: unknown) => new Date(String(time)).toLocaleDateString("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" });
    const chart = createChart(box.current, {
      autoSize: true, grid: { vertLines: { visible: false } },
      timeScale: { tickMarkFormatter: monthName }, localization: { timeFormatter: monthName },
    });
    // Green area above zero, red area below it.
    chart.addSeries(BaselineSeries, {
      baseValue: { type: "price", price: 0 }, lineWidth: 2, pointMarkersVisible: true,
      topLineColor: "#15965d", topFillColor1: "rgba(21,150,93,0.35)", topFillColor2: "rgba(21,150,93,0.03)",
      bottomLineColor: "#c93d47", bottomFillColor1: "rgba(201,61,71,0.03)", bottomFillColor2: "rgba(201,61,71,0.35)",
    }).setData(monthSeries(rows));
    chart.timeScale().fitContent();
    return () => chart.remove();
  }, [rows]);
  return <div ref={box} className="h-56 w-full" role="img" aria-label="Realized profit and loss by month" />;
}

export function Performance() {
  const query = useQuery({ queryKey: ["monthly"], queryFn: getMonthly });
  return (
    <Card title="Realized profit and loss by month">
      <Query query={query}>{(r) => r.rows.some((m) => Number(m.realized_pnl) !== 0) ? <PnlChart rows={r.rows} /> : <Empty>Your monthly results appear after your first profit or loss from a sale.</Empty>}</Query>
    </Card>
  );
}

/** The 4 biggest entries, with everything else added together as "Others". */
function topFour<T extends { value: number; percent: number }>(rows: T[], others: (value: number, percent: number) => T) {
  const sorted = [...rows].sort((a, b) => Number(b.percent) - Number(a.percent));
  if (sorted.length <= 4) return sorted;
  const rest = sorted.slice(4);
  const sum = (key: "value" | "percent") => rest.reduce((total, r) => total + Number(r[key]), 0);
  return [...sorted.slice(0, 4), others(sum("value"), sum("percent"))];
}

export function StockAllocation() {
  const query = useQuery({ queryKey: ["allocation"], queryFn: getAllocation });
  return (
    <Card title="Allocation by stock" className="flex flex-col">
      <div className="flex flex-1 flex-col justify-center">
        <Query query={query}>{(a) => a.by_stock.length
          ? <Donut rows={topFour(a.by_stock, (value, percent) => ({ symbol: "Others", value, percent }))} />
          : <Empty>Buy a stock to see your allocation.</Empty>}</Query>
      </div>
    </Card>
  );
}

const COLOURS = ["#15965d", "#6d5df6", "#c084e8", "#e5484d", "#5f7268"]; // the last one is for "Others"
const TICKS = 60;

/** A strip of ticks coloured by sector share, with the figures listed below. */
export function SectorDistribution() {
  const query = useQuery({ queryKey: ["allocation"], queryFn: getAllocation });
  return (
    <Card title="Allocation by sector" className="flex flex-col">
      <Query query={query}>
        {(a) => {
          if (!a.by_sector.length) return <Empty>Buy a stock to see your allocation.</Empty>;
          const rows = topFour(a.by_sector, (value, percent) => ({ sector: "Others", value, percent }));
          const total = rows.reduce((sum, r) => sum + Number(r.percent), 0);
          const ends = rows.map((_, i) => rows.slice(0, i + 1).reduce((sum, r) => sum + Number(r.percent), 0) / total);
          const colour = (i: number) => COLOURS[i % COLOURS.length];
          return (
            <>
              <div aria-hidden className="flex h-6 justify-between gap-px">
                {Array.from({ length: TICKS }, (_, t) => (
                  <span key={t} className="w-1 rounded-full" style={{ background: colour(ends.findIndex((end) => (t + 0.5) / TICKS <= end)) }} />
                ))}
              </div>
              <ul className="mt-4 flex flex-1 flex-col divide-y divide-line rounded-xl border border-line px-3">
                {rows.map((r, i) => (
                  <li key={r.sector} className="flex flex-1 items-center gap-3 py-3 text-sm">
                    <span aria-hidden className="size-2.5 shrink-0 rounded-sm" style={{ background: colour(i) }} />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{r.sector}</p>
                      <p className="text-xs text-muted">{num(r.percent)}%</p>
                    </div>
                    <span className="font-mono font-semibold">{money(r.value)}</span>
                  </li>
                ))}
              </ul>
            </>
          );
        }}
      </Query>
    </Card>
  );
}
