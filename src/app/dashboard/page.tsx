"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Pending, Recent, Watching } from "@/components/dashboard/activity";
import { Indices } from "@/components/markets/panels";
import { HoldingCards } from "@/components/portfolio/holdings";
import { SectorDistribution } from "@/components/portfolio/panels";
import { Query } from "@/components/shared/states";
import { Change, Grid, Stat } from "@/components/shared/values";
import { Card } from "@/components/ui/card";
import { getPortfolio } from "@/lib/api/portfolio";
import { money } from "@/lib/formatters";

export default function Page() {
  const portfolio = useQuery({ queryKey: ["portfolio"], queryFn: getPortfolio });
  return (
    <>
      <Query query={portfolio}>
        {(p) => (
          <Grid>
            <Stat title="Portfolio value" value={money(p.market_value)}>
              <Change value={p.unrealized_pnl} /> unrealized
            </Stat>
            <Stat title="Account net worth" value={money(p.net_worth)} />
            <Stat title="Available balance" value={money(p.available_balance)} />
            <Stat title="Reserved balance" value={money(p.reserved_balance)} />
          </Grid>
        )}
      </Query>
      <Indices />
      <Card title="Top holdings" action={<Link href="/dashboard/portfolio" className="text-sm text-primary underline">View all</Link>}>
        <Query query={portfolio}>
          {(p) => <HoldingCards rows={[...p.holdings].sort((a, b) => Number(b.market_value) - Number(a.market_value)).slice(0, 6)} />}
        </Query>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2"><SectorDistribution /><Recent /></div>
      <div className="grid gap-4 lg:grid-cols-2"><Watching /><Pending /></div>
    </>
  );
}
