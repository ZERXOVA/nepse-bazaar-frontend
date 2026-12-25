"use client";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { PriceChart } from "@/components/markets/price-chart";
import { StockLogo } from "@/components/shared/stock-logo";
import { WatchButton } from "@/components/shared/watch-button";
import { OrderForm } from "@/components/trading/order-form";
import { OrdersPanel } from "@/components/trading/orders-panel";
import { Card } from "@/components/ui/card";
import { getStocks } from "@/lib/api/market";
import { int, money, num, signed } from "@/lib/formatters";
import type { Side } from "@/types";

function Ticker({ symbol }: { symbol: string }) {
  const stocks = useQuery({ queryKey: ["stocks"], queryFn: getStocks, refetchInterval: 5 * 60_000 });
  const s = stocks.data?.data.find((x) => x.symbol === symbol);
  const down = Number(s?.change) < 0;
  return (
    <section className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-2xl bg-dark p-4 text-white">
      <div className="mr-auto flex min-w-0 items-center gap-3">
        <StockLogo symbol={symbol} className="size-12" />
        <div className="min-w-0">
          <h2 className="font-mono text-2xl font-bold">{symbol}</h2>
          <p className="truncate text-sm text-white/70">{s?.name ?? "Loading…"}</p>
        </div>
      </div>
      <div>
        <p className="font-mono text-2xl font-semibold">{money(s?.ltp)}</p>
        <p className={`mt-1 inline-block rounded-md px-3 py-1.5 font-mono text-sm font-bold ${down ? "bg-red-100 text-negative" : "bg-light text-dark"}`}>
          {signed(s?.change)} ({signed(s?.percent_change, "%")})
        </p>
      </div>
      {([["High", num(s?.high)], ["Low", num(s?.low)], ["Volume", int(s?.volume)]] as const).map(([term, v]) => (
        <div key={term} className="text-sm"><p className="text-white/70">{term}</p><p className="font-mono font-semibold">{v}</p></div>
      ))}
      <div className="rounded-lg bg-card"><WatchButton symbol={symbol} /></div>
    </section>
  );
}

function Content({ initial, side }: { initial: string; side: Side }) {
  const [typed, setTyped] = useState(initial);
  const [shown, setShown] = useState(initial || "NABIL");
  const stocks = useQuery({ queryKey: ["stocks"], queryFn: getStocks });
  // Change the chart only once the text matches a real symbol.
  const change = (text: string) => {
    setTyped(text);
    const symbol = text.trim().toUpperCase();
    if (stocks.data?.data.some((s) => s.symbol === symbol)) setShown(symbol);
  };
  return (
    <>
      <Ticker symbol={shown} />
      {/* The second row takes any extra height, so a longer order form never pushes the orders down. */}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem] lg:grid-rows-[auto_1fr]">
        <Card title="Price chart"><PriceChart symbol={shown} /></Card>
        <Card title="Place an order" className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <OrderForm symbol={typed || shown} side={side} onSymbolChange={change} />
        </Card>
        <div className="min-w-0 lg:col-start-1"><OrdersPanel /></div>
      </div>
    </>
  );
}

function Params() {
  const params = useSearchParams();
  const symbol = (params.get("symbol") ?? "").toUpperCase();
  const side = params.get("side") === "SELL" ? "SELL" : "BUY";
  return <Content key={symbol + side} initial={symbol} side={side} />;
}

export default function Page() {
  return <Suspense><Params /></Suspense>;
}
