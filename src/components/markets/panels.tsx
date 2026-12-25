"use client";
import { useQuery } from "@tanstack/react-query";
import { Empty, Query, Updated } from "@/components/shared/states";
import { Change } from "@/components/shared/values";
import { Card } from "@/components/ui/card";
import { getDepth, getGainers, getIndices, getLosers } from "@/lib/api/market";
import { num } from "@/lib/formatters";
import { label } from "@/lib/utils";
import { StockName } from "./columns";

export function Movers({ kind }: { kind: "gainers" | "losers" }) {
  const query = useQuery({ queryKey: [kind], queryFn: kind === "gainers" ? getGainers : getLosers });
  return (
    <Card title={kind === "gainers" ? "Top gainers" : "Top losers"}>
      <Query query={query}>
        {(r) => r.data.length ? (
          <ul className="divide-y divide-line">
            {r.data.map((s) => (
              <li key={s.symbol} className="flex items-center justify-between gap-3 py-2 text-sm">
                <StockName symbol={s.symbol} />
                <span className="ml-auto font-mono">{num(s.ltp)}</span>
                <span className="w-20 text-right"><Change value={s.percent_change} suffix="%" /></span>
              </li>
            ))}
          </ul>
        ) : <Empty>No {kind} right now.</Empty>}
      </Query>
    </Card>
  );
}

export function Indices() {
  const query = useQuery({ queryKey: ["indices"], queryFn: getIndices });
  return (
    <Card title="Market indices">
      <Query query={query}>
        {(r) => (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {r.data.map((i) => (
                <div key={i.index} className="text-sm">
                  <p className="text-muted">{i.index}</p>
                  <p className="font-mono text-lg font-semibold">{num(i.currentValue)}</p>
                  <Change value={i.perChange} suffix="%" />
                </div>
              ))}
            </div>
            <div className="mt-2"><Updated at={r.last_updated} stale={r.stale} /></div>
          </>
        )}
      </Query>
    </Card>
  );
}

export function Depth() {
  const query = useQuery({ queryKey: ["depth"], queryFn: getDepth });
  return (
    <Card title="Supply and demand (whole market)">
      <Query query={query}>
        {(r) => (
          <div className="grid gap-4 sm:grid-cols-2">
            {(["demand", "supply"] as const).map((side) => (
              <div key={side} className="min-w-0 overflow-x-auto">
                <h3 className="text-sm font-medium">{label(side)}</h3>
                {r.data[side].length ? (
                  <table className="w-full text-xs">
                    <thead><tr>{Object.keys(r.data[side][0]).map((k) => <th key={k} className="p-1 text-left">{label(k)}</th>)}</tr></thead>
                    <tbody>
                      {r.data[side].slice(0, 10).map((row, i) => (
                        <tr key={i}>{Object.values(row).map((v, j) => <td key={j} className="p-1 font-mono">{String(v)}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                ) : <Empty>The data source has no {side} entries right now.</Empty>}
              </div>
            ))}
          </div>
        )}
      </Query>
    </Card>
  );
}
