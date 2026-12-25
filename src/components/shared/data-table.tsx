"use client";
import { ArrowDown, ArrowUp } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Empty } from "./states";

export interface Column<T> {
  title: string;
  cell: (row: T) => React.ReactNode;
  sort?: (row: T) => string | number;
}

/** A table on desktop and cards on phones. The first column is the card heading. */
export function DataTable<T>({ rows, columns, rowKey, pageSize = 15, empty = "Nothing to show yet." }:
  { rows: T[]; columns: Column<T>[]; rowKey: (row: T) => React.Key; pageSize?: number; empty?: string }) {
  const [sorting, setSorting] = useState<{ index: number; up: boolean } | null>(null);
  const [page, setPage] = useState(0);
  if (!rows.length) return <Empty>{empty}</Empty>;

  const by = sorting && columns[sorting.index].sort;
  const sorted = by
    ? [...rows].sort((a, b) => {
        const x = by(a), y = by(b);
        const order = typeof x === "string" ? x.localeCompare(String(y)) : x - Number(y);
        return sorting.up ? order : -order;
      })
    : rows;
  const pages = Math.ceil(sorted.length / pageSize);
  const current = Math.min(page, pages - 1);
  const visible = sorted.slice(current * pageSize, (current + 1) * pageSize);
  // The data source can repeat a row (the same IPO listed twice), so number any repeats.
  const seen = new Map<React.Key, number>();
  const keys = visible.map((row) => {
    const key = rowKey(row);
    const times = seen.get(key) ?? 0;
    seen.set(key, times + 1);
    return times ? `${String(key)}#${times}` : key;
  });
  const toggle = (index: number) => {
    setSorting({ index, up: sorting?.index === index ? !sorting.up : true });
    setPage(0);
  };

  return (
    <div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-muted">
              {columns.map((c, i) => (
                <th key={c.title} className="px-2 py-2 font-medium"
                  aria-sort={sorting?.index === i ? (sorting.up ? "ascending" : "descending") : undefined}>
                  {c.sort ? (
                    <button onClick={() => toggle(i)} className="inline-flex items-center gap-1 hover:text-primary">
                      {c.title}
                      {sorting?.index === i && (sorting.up ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
                    </button>
                  ) : c.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row, r) => (
              <tr key={keys[r]} className="border-b border-line last:border-0 hover:bg-bg">
                {columns.map((c) => <td key={c.title} className="px-2 py-2.5">{c.cell(row)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-2 md:hidden">
        {visible.map((row, r) => (
          <li key={keys[r]} className="rounded-lg border border-line p-3 text-sm">
            <div className="mb-2 font-semibold">{columns[0].cell(row)}</div>
            <dl className="grid grid-cols-2 gap-2">
              {columns.slice(1).map((c) => (
                <div key={c.title} className="min-w-0 break-words">
                  <dt className="text-xs text-muted">{c.title}</dt>
                  <dd>{c.cell(row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      {pages > 1 && <Pager page={current + 1} pages={pages} onChange={(p) => setPage(p - 1)} />}
    </div>
  );
}

export function Pager({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  return (
    <div className="mt-3 flex items-center justify-end gap-2 text-sm">
      <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button>
      <span>Page {page} of {pages}</span>
      <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</Button>
    </div>
  );
}
