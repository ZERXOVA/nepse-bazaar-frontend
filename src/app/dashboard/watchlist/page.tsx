"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { StockName, TradeLinks } from "@/components/markets/columns";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Query } from "@/components/shared/states";
import { Change } from "@/components/shared/values";
import { WatchButton } from "@/components/shared/watch-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getStocks } from "@/lib/api/market";
import { addWatch, getWatchlist } from "@/lib/api/watchlist";
import { num } from "@/lib/formatters";
import type { WatchItem } from "@/types";

const columns: Column<WatchItem>[] = [
  { title: "Stock", cell: (i) => <StockName symbol={i.symbol} name={i.stock?.name} />, sort: (i) => i.symbol },
  { title: "LTP", cell: (i) => <span className="font-mono">{num(i.stock?.ltp)}</span>, sort: (i) => Number(i.stock?.ltp) },
  { title: "Change", cell: (i) => <Change value={i.stock?.change} /> },
  { title: "Change %", cell: (i) => <Change value={i.stock?.percent_change} suffix="%" />, sort: (i) => Number(i.stock?.percent_change) },
  { title: "Trade", cell: (i) => <TradeLinks symbol={i.symbol} /> },
  { title: "Watch", cell: (i) => <WatchButton symbol={i.symbol} /> },
];

export default function Page() {
  const client = useQueryClient();
  const [symbol, setSymbol] = useState("");
  const list = useQuery({ queryKey: ["watchlist"], queryFn: getWatchlist });
  const stocks = useQuery({ queryKey: ["stocks"], queryFn: getStocks });
  const add = useMutation({
    mutationFn: addWatch,
    onSuccess: () => { toast.success("Added to watchlist"); setSymbol(""); return client.invalidateQueries({ queryKey: ["watchlist"] }); },
  });
  return (
    <Card title="Watchlist">
      <form className="mb-3 flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (symbol.trim()) add.mutate(symbol.trim().toUpperCase()); }}>
        <Input label="Add a stock" list="watch-symbols" placeholder="Symbol" value={symbol} onChange={(e) => setSymbol(e.target.value)} />
        <datalist id="watch-symbols">{stocks.data?.data.map((s) => <option key={s.symbol} value={s.symbol}>{s.name}</option>)}</datalist>
        <Button type="submit" disabled={!symbol.trim() || add.isPending}>Add</Button>
      </form>
      <Query query={list}>{(items) => <DataTable rows={items} columns={columns} rowKey={(i) => i.symbol} empty="Your watchlist is empty. Add a symbol to follow its price." />}</Query>
    </Card>
  );
}
