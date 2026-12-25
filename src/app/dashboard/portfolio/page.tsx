"use client";
import { useQuery } from "@tanstack/react-query";
import { Holdings } from "@/components/portfolio/holdings";
import { Performance, StockAllocation } from "@/components/portfolio/panels";
import { Query } from "@/components/shared/states";
import { Change, Grid, Stat } from "@/components/shared/values";
import { Card } from "@/components/ui/card";
import { getPortfolio } from "@/lib/api/portfolio";
import { money } from "@/lib/formatters";

export default function Page() {
  const portfolio = useQuery({ queryKey: ["portfolio"], queryFn: getPortfolio });
  return (
    <Query query={portfolio} rows={6}>
      {(p) => (
        <>
          <Grid>
            <Stat title="Portfolio value" value={money(p.market_value)} />
            <Stat title="Total investment" value={money(p.investment)} />
            <Stat title="Unrealized profit/loss" value={<Change value={p.unrealized_pnl} />} />
            <Stat title="Realized profit/loss" value={<Change value={p.realized_pnl} />} />
          </Grid>
          <Card title="Holdings"><Holdings rows={p.holdings} /></Card>
          <div className="grid gap-4 lg:grid-cols-2"><StockAllocation /><Performance /></div>
        </>
      )}
    </Query>
  );
}
