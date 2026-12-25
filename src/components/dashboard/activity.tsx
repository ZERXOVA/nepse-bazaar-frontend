"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { StockName } from "@/components/markets/columns";
import { Empty, Query } from "@/components/shared/states";
import { StockLogo } from "@/components/shared/stock-logo";
import { Change } from "@/components/shared/values";
import { Card } from "@/components/ui/card";
import { Amount, TypeBadge, TypeIcon } from "@/components/wallet/transaction";
import { getOrders } from "@/lib/api/trading";
import { getTransactions } from "@/lib/api/wallet";
import { getWatchlist } from "@/lib/api/watchlist";
import { dateTime, int, money, num } from "@/lib/formatters";

const all = (href: string) => <Link href={href} className="text-sm text-primary underline">View all</Link>;
/** Each entry is its own box, matching the sidebar links. */
const box = "rounded-xl border border-line bg-card p-3 text-sm shadow-sm transition-colors hover:border-primary hover:bg-light";

export function Watching() {
  const watch = useQuery({ queryKey: ["watchlist"], queryFn: getWatchlist });
  return (
      <Card title="Watchlist" action={all("/dashboard/watchlist")}>
        <Query query={watch}>
          {(items) => items.length ? (
            <ul className="space-y-2">
              {items.slice(0, 5).map((i) => (
                <li key={i.symbol} className={`${box} flex items-center justify-between gap-3`}>
                  <StockName symbol={i.symbol} />
                  <span className="ml-auto font-mono">{num(i.stock?.ltp)}</span>
                  <Change value={i.stock?.percent_change} suffix="%" />
                </li>
              ))}
            </ul>
          ) : <Empty>Star a stock in Markets to watch it here.</Empty>}
        </Query>
      </Card>
  );
}

export function Pending() {
  const pending = useQuery({ queryKey: ["orders", "PENDING", 1], queryFn: () => getOrders("PENDING") });
  return (
      <Card title="Pending orders" action={all("/dashboard/orders")}>
        <Query query={pending}>
          {(r) => r.results.length ? (
            <ul className="space-y-2">
              {r.results.slice(0, 5).map((o) => (
                <li key={o.id} className={box}>
                  <div className="flex items-center gap-3">
                    <StockLogo symbol={o.symbol} className="size-10" />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2">
                        <TypeBadge type={o.side} />
                        <StockName symbol={o.symbol} logo={false} />
                        <span className="text-xs text-muted">{o.order_type === "LIMIT" ? "Limit order" : "Market order"}</span>
                      </p>
                      <p className="text-xs text-muted">Placed {dateTime(o.created_at)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-semibold">{o.limit_price ? money(o.limit_price) : "Market price"}</p>
                      <p className="text-xs text-muted">Quantity: {int(o.quantity)}</p>
                    </div>
                  </div>
                  {Number(o.reserved_amount) > 0 && (
                    <p className="mt-2 flex justify-between gap-3 border-t border-line pt-2 text-xs text-muted">
                      Reserved amount <span className="font-mono font-semibold text-ink">{money(o.reserved_amount)}</span>
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : <Empty>No pending orders.</Empty>}
        </Query>
      </Card>
  );
}

export function Recent() {
  const recent = useQuery({ queryKey: ["transactions", 1], queryFn: () => getTransactions() });
  return (
      <Card title="Recent transactions" action={all("/dashboard/wallet")}>
        <Query query={recent}>
          {(r) => r.results.length ? (
            <ul className="space-y-2">
              {r.results.slice(0, 5).map((t) => (
                <li key={t.id} className={`${box} flex items-center gap-3`}>
                  {t.symbol ? <StockLogo symbol={t.symbol} className="size-10" /> : <TypeIcon type={t.type} />}
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2">
                      <TypeBadge type={t.type} />
                      {t.symbol && <StockName symbol={t.symbol} logo={false} />}
                    </p>
                    <p className="truncate text-xs text-muted">{t.stock_name ?? t.description}</p>
                  </div>
                  <div className="text-right">
                    <Amount t={t} />
                    <p className="text-xs text-muted">{dateTime(t.created_at)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : <Empty>No transactions yet.</Empty>}
        </Query>
      </Card>
  );
}
