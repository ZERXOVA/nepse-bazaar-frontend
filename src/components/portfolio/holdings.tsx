import { StockName, TradeLinks } from "@/components/markets/columns";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Empty } from "@/components/shared/states";
import { StockLogo } from "@/components/shared/stock-logo";
import { Change } from "@/components/shared/values";
import { money } from "@/lib/formatters";
import type { Holding } from "@/types";

const mono = (v: React.ReactNode) => <span className="font-mono">{v}</span>;

const columns: Column<Holding>[] = [
  { title: "Stock", cell: (h) => <StockName symbol={h.symbol} name={h.sector} />, sort: (h) => h.symbol },
  { title: "Quantity", cell: (h) => mono(h.quantity), sort: (h) => h.quantity },
  { title: "Avg. buy price", cell: (h) => mono(money(h.average_price)) },
  { title: "Current price", cell: (h) => mono(h.price_available ? money(h.current_price) : "Not available") },
  { title: "Value", cell: (h) => mono(money(h.market_value)), sort: (h) => Number(h.market_value) },
  { title: "Profit/loss", cell: (h) => <Change value={h.unrealized_pnl} />, sort: (h) => Number(h.unrealized_pnl) },
  { title: "Profit/loss %", cell: (h) => <Change value={h.unrealized_pnl_percent} suffix="%" /> },
  { title: "Trade", cell: (h) => <TradeLinks symbol={h.symbol} /> },
];

/** Dashboard view: one card per stock. */
export function HoldingCards({ rows }: { rows: Holding[] }) {
  if (!rows.length) return <Empty>You have no holdings yet. Buy a stock to start.</Empty>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {rows.map((h) => {
        const down = Number(h.unrealized_pnl) < 0;
        return (
          <li key={h.symbol} className="space-y-3 rounded-xl border border-line p-4 transition-colors hover:border-primary">
            <div className="flex items-center gap-3">
              <StockLogo symbol={h.symbol} className="size-10" />
              <div className="min-w-0">
                <StockName symbol={h.symbol} logo={false} />
                <p className="truncate text-xs text-muted">{h.sector}</p>
              </div>
            </div>
            <p className="font-mono text-xl font-bold">{money(h.market_value)}</p>
            <div className="flex flex-wrap justify-between gap-2 text-xs">
              <span className={down ? "text-negative" : "text-primary"}>
                {down ? "▼" : "▲"} <Change value={h.unrealized_pnl_percent} suffix="%" /> (<Change value={h.unrealized_pnl} />)
              </span>
              <span className="text-muted">Quantity: <b className="font-mono text-ink">{h.quantity}</b></span>
            </div>
            <TradeLinks symbol={h.symbol} />
          </li>
        );
      })}
    </ul>
  );
}

export function Holdings({ rows }: { rows: Holding[] }) {
  return <DataTable rows={rows} columns={columns} rowKey={(h) => h.symbol} empty="You have no holdings yet. Buy a stock to start." />;
}
