"use client";
import { useQuery } from "@tanstack/react-query";
import { useDeferredValue, useState } from "react";
import { StockName } from "@/components/markets/columns";
import { DataTable, Pager } from "@/components/shared/data-table";
import { Empty, Query, Updated } from "@/components/shared/states";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { getDisclosures, getDividends, getIpos, getNotices } from "@/lib/api/market";
import { dateTime, num } from "@/lib/formatters";

const pages = (count = 0, page: number, onChange: (p: number) => void) =>
  count > 20 && <Pager page={page} pages={Math.ceil(count / 20)} onChange={onChange} />;

function Ipos({ search }: { search: string }) {
  const query = useQuery({ queryKey: ["ipos"], queryFn: getIpos });
  return (
    <Query query={query}>
      {(r) => (
        <>
          <Updated at={r.last_updated} stale={r.stale} />
          <DataTable rowKey={(i) => i.company + i.announcement_date} empty="No IPOs match."
            rows={[...r.data.upcoming, ...r.data.old].filter((i) => i.company.toLowerCase().includes(search.toLowerCase()))}
            columns={[
              { title: "Company", cell: (i) => <a className="underline hover:text-primary" href={i.url} target="_blank" rel="noreferrer">{i.company}</a> },
              { title: "Units", cell: (i) => i.units },
              { title: "Open dates", cell: (i) => i.date_range },
              { title: "Announced", cell: (i) => i.announcement_date },
            ]} />
        </>
      )}
    </Query>
  );
}

function Dividends({ search }: { search: string }) {
  const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ["dividends", search, page], queryFn: () => getDividends(search, page) });
  return (
    <Query query={query}>
      {(r) => (
        <>
          <DataTable rows={r.data} rowKey={(d) => `${d.symbol}-${d.fiscalYear}-${d.announce}-${d.total}`} pageSize={20} empty="No dividends match."
            columns={[
              { title: "Stock", cell: (d) => <StockName symbol={d.symbol} /> },
              { title: "Fiscal year", cell: (d) => d.fiscalYear },
              { title: "Bonus %", cell: (d) => num(d.bonus) },
              { title: "Cash %", cell: (d) => num(d.cash) },
              { title: "Total %", cell: (d) => num(d.total) },
              { title: "Announced", cell: (d) => d.announce ?? "—" },
            ]} />
          {pages(r.count, page, setPage)}
        </>
      )}
    </Query>
  );
}

function Notices({ search }: { search: string }) {
  const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ["notices", search, page], queryFn: () => getNotices(search, page) });
  return (
    <Query query={query}>
      {(r) => {
        const items = [...(page === 1 ? r.announcements ?? [] : []), ...r.data];
        return items.length ? (
          <>
            <ul className="divide-y divide-line">
              {items.map((n) => (
                <li key={`${n.id}-${n.title}`} className="py-3 text-sm">
                  <details>
                    <summary className="cursor-pointer font-medium hover:text-primary">{n.title}</summary>
                    <p className="mt-2 whitespace-pre-line">{n.body}</p>
                    {n.created_at && <p className="text-xs text-muted">{dateTime(n.created_at)}</p>}
                  </details>
                </li>
              ))}
            </ul>
            {pages(r.count, page, setPage)}
          </>
        ) : <Empty>No notices match.</Empty>;
      }}
    </Query>
  );
}

function Disclosures({ search }: { search: string }) {
  const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ["disclosures", search, page], queryFn: () => getDisclosures(search, page) });
  return (
    <Query query={query}>
      {(r) => (
        <>
          <DataTable rows={r.data} rowKey={(d) => d.id} pageSize={20} empty="No disclosures match."
            columns={[
              { title: "Stock", cell: (d) => <StockName symbol={d.symbol} /> },
              { title: "Title", cell: (d) => d.title },
              { title: "Source", cell: (d) => d.source },
              { title: "Published", cell: (d) => dateTime(d.publishedAt) },
            ]} />
          {pages(r.count, page, setPage)}
        </>
      )}
    </Query>
  );
}

export default function Page() {
  const [tab, setTab] = useState("ipo");
  const [text, setText] = useState("");
  const search = useDeferredValue(text);
  return (
    <Card title="Announcements">
      <Tabs value={tab} onChange={(v) => { setTab(v); setText(""); }}
        items={[["ipo", "IPOs"], ["dividends", "Dividends"], ["notices", "Notices"], ["disclosures", "Disclosures"]]}>
        <Input label="Search" type="search" value={text} onChange={(e) => setText(e.target.value)} />
        <TabsContent value="ipo"><Ipos search={search} /></TabsContent>
        <TabsContent value="dividends"><Dividends key={search} search={search} /></TabsContent>
        <TabsContent value="notices"><Notices key={search} search={search} /></TabsContent>
        <TabsContent value="disclosures"><Disclosures key={search} search={search} /></TabsContent>
      </Tabs>
    </Card>
  );
}
