"use client";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { stockColumns } from "@/components/markets/columns";
import { Depth, Indices, Movers } from "@/components/markets/panels";
import { DataTable } from "@/components/shared/data-table";
import { Query, Updated } from "@/components/shared/states";
import { Details } from "@/components/shared/values";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SelectMenu } from "@/components/ui/select-menu";
import { getSectors, getSectorStocks, getStocks, getSummary } from "@/lib/api/market";
import { num } from "@/lib/formatters";

function Stocks({ initial }: { initial: string }) {
  const [search, setSearch] = useState(initial);
  const [sector, setSector] = useState("");
  const stocks = useQuery({ queryKey: ["stocks"], queryFn: getStocks });
  const sectors = useQuery({ queryKey: ["sectors"], queryFn: getSectors });
  const filtered = useQuery({
    queryKey: ["stocks", sector],
    queryFn: () => getSectorStocks(sector),
    enabled: !!sector,
  });
  const active = sector ? filtered : stocks;
  const term = search.toLowerCase();
  return (
    <Card title="All stocks">
      <div className="mb-3 grid gap-3 sm:grid-cols-2">
        <Input label="Search" type="search" placeholder="Symbol or company name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <SelectMenu label="Sector" value={sector} onChange={setSector}
          options={[{ value: "", label: "All sectors" }, ...(sectors.data?.data.map((s) => ({ value: s.sector, label: s.sector })) ?? [])]} />
      </div>
      <Query query={active} rows={8}>
        {(r) => (
          <>
            <Updated at={r.last_updated} stale={r.stale} />
            <DataTable key={term + sector} pageSize={20} columns={stockColumns} rowKey={(s) => s.symbol} empty="No stocks match your search."
              rows={r.data.filter((s) => s.symbol.toLowerCase().includes(term) || s.name.toLowerCase().includes(term))} />
          </>
        )}
      </Query>
    </Card>
  );
}

function Content() {
  const q = useSearchParams().get("q") ?? "";
  const summary = useQuery({ queryKey: ["summary"], queryFn: getSummary });
  return (
    <>
      <Indices />
      <Stocks key={q} initial={q} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Movers kind="gainers" />
        <Movers kind="losers" />
        <Card title="Market summary">
          <Query query={summary}>{(r) => <Details items={r.data.map((s) => [s.detail.replace(/:$/, ""), num(s.value)])} />}</Query>
        </Card>
      </div>
      <Depth />
    </>
  );
}

export default function Page() {
  return <Suspense><Content /></Suspense>;
}
