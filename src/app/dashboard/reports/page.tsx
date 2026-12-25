"use client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { StockName } from "@/components/markets/columns";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Empty, Query } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StockPicker } from "@/components/ui/stock-picker";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { downloadReport, getReport, getStockReport, type ReportName } from "@/lib/api/reports";
import { label } from "@/lib/utils";
import type { Row } from "@/types";

function Table({ rows }: { rows: Row[] }) {
  if (!rows.length) return <Empty>No data for this report yet.</Empty>;
  const columns: Column<Row>[] = Object.keys(rows[0]).map((key) => ({ title: label(key), cell: (r) => (key === "symbol" ? <StockName symbol={String(r[key])} /> : r[key]), sort: (r) => r[key] }));
  return <DataTable rows={rows.map((r, id) => ({ ...r, __id: id }))} columns={columns} rowKey={(r) => (r as Row).__id} />;
}

export default function Page() {
  const [tab, setTab] = useState("portfolio");
  const [symbol, setSymbol] = useState("");
  const [chosen, setChosen] = useState("");
  const isStock = tab === "stock";
  const [dates, setDates] = useState({ from: "", to: "" });
  const dated = ["trading", "pnl", "wallet"].includes(tab);
  const range = dated ? dates : {};
  const invalid = dated && !!dates.from && !!dates.to && dates.from > dates.to;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" });
  const report = useQuery({
    queryKey: ["report", tab, chosen, range],
    queryFn: () => (isStock ? getStockReport(chosen) : getReport(tab as ReportName, range)),
    enabled: (!isStock || !!chosen) && !invalid,
  });
  const download = useMutation({
    mutationFn: (format: "pdf" | "csv") => downloadReport(tab as ReportName, format, range),
    onSuccess: () => toast.success("Report downloaded"),
  });
  return (
    <Card title="Reports" className="hide-page-scrollbar">
      <Tabs value={tab} onChange={setTab}
        items={[["portfolio", "Portfolio"], ["trading", "Trading"], ["pnl", "Profit/loss"], ["wallet", "Wallet"], ["monthly", "Monthly"], ["stock", "By stock"]]}>
        <TabsContent value={tab} className="space-y-3">
          {isStock ? (
            <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); setChosen(symbol.trim().toUpperCase()); }}>
              <div className="w-full max-w-sm"><StockPicker label="Stock" value={symbol} onChange={setSymbol} onPick={setChosen} /></div>
              <Button type="submit" disabled={!symbol.trim()}>Show report</Button>
            </form>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {(["pdf", "csv"] as const).map((f) => (
                <Button key={f} variant="outline" size="sm" disabled={download.isPending || invalid} onClick={() => download.mutate(f)}>
                  <Download className="size-4" />Download {f.toUpperCase()}
                </Button>
              ))}
              {dated && (
                <fieldset className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-bg px-3 py-1.5 text-sm">
                  <legend className="sr-only">Report period</legend>
                  {(["from", "to"] as const).map((key) => (
                    <label key={key} className="flex items-center gap-2 capitalize">
                      {key}
                      <input type="date" max={today} value={dates[key]} onChange={(e) => setDates({ ...dates, [key]: e.target.value })}
                        className="h-9 rounded-lg border border-line bg-card px-2 accent-primary focus:ring-4 focus:ring-light" />
                    </label>
                  ))}
                  {(dates.from || dates.to) && <Button size="sm" variant="ghost" onClick={() => setDates({ from: "", to: "" })}>Clear</Button>}
                </fieldset>
              )}
            </div>
          )}
          {invalid ? <p role="alert" className="text-sm text-negative">The “from” date must not be after the “to” date.</p>
            : isStock && !chosen ? <Empty>Enter a symbol to see its trades.</Empty>
            : <Query query={report}>{(r) => <Table key={tab + chosen} rows={r.rows} />}</Query>}
        </TabsContent>
      </Tabs>
    </Card>
  );
}
