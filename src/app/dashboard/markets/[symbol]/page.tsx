"use client";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Depth } from "@/components/markets/panels";
import { PriceChart } from "@/components/markets/price-chart";
import { Empty, Query, Updated } from "@/components/shared/states";
import { Change, Details } from "@/components/shared/values";
import { StockLogo } from "@/components/shared/stock-logo";
import { WatchButton } from "@/components/shared/watch-button";
import { OrderForm } from "@/components/trading/order-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { getCompany, getFinancials, getStock } from "@/lib/api/market";
import { int, money, num } from "@/lib/formatters";
import type { Side } from "@/types";

export default function Page() {
  const symbol = decodeURIComponent(useParams<{ symbol: string }>().symbol).toUpperCase();
  const [side, setSide] = useState<Side | null>(null);
  const stock = useQuery({ queryKey: ["stock", symbol], queryFn: () => getStock(symbol) });
  const company = useQuery({ queryKey: ["company", symbol], queryFn: () => getCompany(symbol) });
  const financials = useQuery({ queryKey: ["financials", symbol], queryFn: () => getFinancials(symbol) });

  return (
    <Query query={stock} rows={6}>
      {({ data: s, last_updated, stale }) => (
        <>
          <Card>
            <div className="flex flex-wrap items-center gap-3">
              <div className="mr-auto">
                <h2 className="flex items-center gap-3 font-mono text-2xl font-bold"><StockLogo symbol={s.symbol} className="size-12" />{s.symbol}</h2>
                <p className="text-sm text-muted">{s.name}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-2xl font-semibold">{money(s.ltp)}</p>
                <p className="space-x-2 text-sm"><Change value={s.change} /><Change value={s.percent_change} suffix="%" /></p>
              </div>
              <WatchButton symbol={s.symbol} />
              <Button onClick={() => setSide("BUY")}>BUY</Button>
              <Button variant="danger" onClick={() => setSide("SELL")}>SELL</Button>
            </div>
            <div className="mt-2"><Updated at={last_updated} stale={stale} /></div>
          </Card>
          <Card title="Price history">
            <PriceChart symbol={symbol} />
          </Card>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="Today">
              <Details items={[["Previous close", num(s.previous_close)], ["High", num(s.high)], ["Low", num(s.low)],
                ["Volume", int(s.volume)], ["Turnover", money(s.turnover)], ["Trades", int(s.trades)]]} />
            </Card>
            <Card title="Company">
              <Query query={company}>
                {({ data: c }) => (
                  <Details items={[["Name", c.companyName], ["Sector", c.sectorName], ["Type", c.instrumentType],
                    ["Address", c.profile?.address ?? "—"], ["Website", c.website || "—"]]} />
                )}
              </Query>
            </Card>
          </div>
          <Card title="Financial indicators">
            {financials.isError ? <Empty>No financial reports are available for this stock.</Empty> : (
              <Query query={financials}>
                {(f) => f.data.length ? (
                  <Details items={[["Report", `${f.data[0].quarter ?? f.data[0].type}, ${f.data[0].fy}`], ["EPS", num(f.data[0].eps)],
                    ["P/E ratio", num(f.data[0].pe)], ["Net worth per share", num(f.data[0].net_worth_per_share)]]} />
                ) : <Empty>No financial reports yet.</Empty>}
              </Query>
            )}
          </Card>
          <Depth />
          <Dialog open={!!side} onClose={() => setSide(null)} title={`${side === "SELL" ? "SELL" : "BUY"} ${s.symbol}`}>
            {side && <OrderForm symbol={s.symbol} side={side} onDone={() => setSide(null)} />}
          </Dialog>
        </>
      )}
    </Query>
  );
}
