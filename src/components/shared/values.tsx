import { signed } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { Num } from "@/types";

export function Change({ value, suffix = "" }: { value: Num | null | undefined; suffix?: string }) {
  const n = Number(value ?? 0);
  return <span className={cn("font-mono", n > 0 && "text-primary", n < 0 && "text-negative")}>{signed(value, suffix)}</span>;
}

export function Stat({ title, value, children }: { title: string; value: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-line bg-card p-4 shadow-sm">
      <p className="text-sm text-muted">{title}</p>
      <p className="mt-1 break-words font-mono text-[15px] font-semibold sm:text-lg">{value}</p>
      {children && <p className="text-sm">{children}</p>}
    </div>
  );
}

export const Grid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{children}</div>
);

export function Details({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="divide-y divide-line text-sm">
      {items.map(([term, value]) => (
        <div key={term} className="flex justify-between gap-4 py-1.5">
          <dt className="text-muted">{term}</dt>
          <dd className="break-words text-right font-mono">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Bars({ items }: { items: { name: string; percent: number; text: string }[] }) {
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i.name} className="text-sm">
          <div className="flex justify-between gap-3"><span>{i.name}</span><span className="font-mono">{i.text}</span></div>
          <div className="mt-1 h-2 rounded-full bg-line">
            <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.min(Math.abs(i.percent), 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
