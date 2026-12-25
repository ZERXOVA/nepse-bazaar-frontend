"use client";
import type { UseQueryResult } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { dateTime } from "@/lib/formatters";

export function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-2">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="h-8 animate-pulse rounded-lg bg-line" />)}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-6 text-center text-sm text-muted">{children}</p>;
}

/** Handles loading, error and retry for any query. */
export function Query<T>({ query, rows, children }:
  { query: UseQueryResult<T>; rows?: number; children: (data: T) => React.ReactNode }) {
  if (query.data !== undefined) return <>{children(query.data)}</>;
  if (query.isError)
    return (
      <div role="alert" className="space-y-2 py-4 text-center text-sm">
        <p className="text-negative">{query.error.message}</p>
        <Button size="sm" variant="outline" onClick={() => query.refetch()}>Try again</Button>
      </div>
    );
  return <Skeleton rows={rows} />;
}

export function Updated({ at, stale }: { at: string; stale: boolean }) {
  return (
    <p className={stale ? "rounded-lg bg-amber-100 px-2 py-1 text-xs text-amber-900" : "text-xs text-muted"}>
      {stale ? "Old data: the market source could not be reached. " : ""}Fetched {dateTime(at)}
    </p>
  );
}
