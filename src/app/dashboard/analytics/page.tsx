"use client";
import { useQuery } from "@tanstack/react-query";
import { StockName } from "@/components/markets/columns";
import { Performance, SectorDistribution, StockAllocation } from "@/components/portfolio/panels";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Query } from "@/components/shared/states";
import { Change, Details, Grid, Stat } from "@/components/shared/values";
import { Card } from "@/components/ui/card";
import { getBehaviour, getPerformance, getRisk, getStockStats } from "@/lib/api/analytics";
import { money, num } from "@/lib/formatters";
import { label } from "@/lib/utils";
import type { StockStat } from "@/types";

const columns: Column<StockStat>[] = [
  { title: "Stock", cell: (s) => <StockName symbol={s.symbol} />, sort: (s) => s.symbol },
  { title: "Trades", cell: (s) => s.trades, sort: (s) => s.trades },
  { title: "Bought", cell: (s) => s.bought },
  { title: "Sold", cell: (s) => s.sold },
  { title: "Charges", cell: (s) => money(s.charges) },
  { title: "Realized", cell: (s) => <Change value={s.realized_pnl} />, sort: (s) => Number(s.realized_pnl) },
  { title: "Unrealized", cell: (s) => <Change value={s.unrealized_pnl} />, sort: (s) => Number(s.unrealized_pnl) },
];

export default function Page() {
  const performance = useQuery({ queryKey: ["performance"], queryFn: getPerformance });
  const risk = useQuery({ queryKey: ["risk"], queryFn: getRisk });
  const behaviour = useQuery({ queryKey: ["behaviour"], queryFn: getBehaviour });
  const stocks = useQuery({ queryKey: ["stockStats"], queryFn: getStockStats });
  return (
    <>
      <Query query={performance}>
        {(p) => (
          <Grid>
            <Stat title="Return" value={<Change value={p.return_percent} suffix="%" />} />
            <Stat title="Total profit/loss" value={<Change value={p.total_pnl} />} />
            <Stat title="Realized" value={<Change value={p.realized_pnl} />} />
            <Stat title="Unrealized" value={<Change value={p.unrealized_pnl} />} />
          </Grid>
        )}
      </Query>
      <Performance />
      <div className="grid gap-4 lg:grid-cols-2"><StockAllocation /><SectorDistribution /></div>
      <Card title="Stock by stock">
        <Query query={stocks}>{(rows) => <DataTable rows={rows} columns={columns} rowKey={(s) => s.symbol} empty="No trades yet." />}</Query>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Risk">
          <Query query={risk}>
            {(r) => (
              <>
                <Details items={[["Concentration risk", label(r.level.toLowerCase())], ["Largest holding", `${num(r.largest_holding_percent)}%`],
                  ["Diversification score", num(r.diversification_score)]]} />
                <p className="mt-2 text-xs text-muted">{r.note}</p>
              </>
            )}
          </Query>
        </Card>
        <Card title="Trading behaviour">
          <Query query={behaviour}>
            {(b) => (
              <Details items={[["Total orders", b.total_orders],
                ...Object.entries({ ...b.by_status, ...b.by_side, ...b.by_type }).map(([k, v]): [string, number] => [`${label(k.toLowerCase())} orders`, v]),
                ["Cancel rate", `${num(b.cancel_rate_percent)}%`], ["Profitable sells", `${num(b.win_rate_percent)}%`],
                ["Charges paid", money(b.total_charges_paid)]]} />
            )}
          </Query>
        </Card>
      </div>
    </>
  );
}
