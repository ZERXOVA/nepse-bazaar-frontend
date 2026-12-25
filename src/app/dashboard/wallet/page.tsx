"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { StockName } from "@/components/markets/columns";
import { Confirm } from "@/components/shared/confirm";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Query } from "@/components/shared/states";
import { Grid, Stat } from "@/components/shared/values";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Amount, TypeBadge } from "@/components/wallet/transaction";
import { deposit, getAllTransactions, getWallet, resetWallet, withdraw } from "@/lib/api/wallet";
import { dateTime, int, money } from "@/lib/formatters";
import type { WalletTransaction } from "@/types";

const schema = z.object({
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Enter an amount")
    .refine((v) => Number(v) >= 1 && Number(v) <= 10_000_000, "Between Rs 1 and Rs 1,00,00,000"),
});

const columns: Column<WalletTransaction>[] = [
  { title: "Type", cell: (t) => <TypeBadge type={t.type} /> },
  { title: "Stock", cell: (t) => t.symbol ? <StockName symbol={t.symbol} name={t.stock_name ?? undefined} /> : "—" },
  { title: "Amount", cell: (t) => <Amount t={t} /> },
  { title: "Balance after", cell: (t) => <span className="font-mono">{money(t.balance_after)}</span> },
  { title: "Date", cell: (t) => dateTime(t.created_at) },
  { title: "Description", cell: (t) => t.description },
];

const capitalColumns = columns.filter((c) => c.title !== "Stock");
const isTrade = (t: WalletTransaction) => t.type === "BUY" || t.type === "SELL";

export default function Page() {
  const client = useQueryClient();
  const [history, setHistory] = useState("capital");
  const [amount, setAmount] = useState<number | null>(null);
  const [resetting, setResetting] = useState(false);
  const wallet = useQuery({ queryKey: ["wallet"], queryFn: getWallet });
  const transactions = useQuery({ queryKey: ["transactions", "all"], queryFn: getAllTransactions });
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { amount: "" } });
  const done = (message: string) => () => { toast.success(message); return client.invalidateQueries(); };
  const [mode, setMode] = useState("deposit");
  const out = mode === "withdraw";
  const move = useMutation({
    mutationFn: (value: number) => (out ? withdraw(value) : deposit(value)),
    onSuccess: () => done(out ? "Virtual money withdrawn" : "Virtual money added")(),
    onSettled: () => { setAmount(null); form.reset(); },
  });
  const reset = useMutation({ mutationFn: resetWallet, onSuccess: done("Wallet reset"), onSettled: () => setResetting(false) });

  return (
    <>
      <Query query={wallet}>
        {(w) => (
          <Grid>
            <Stat title="Total balance" value={money(w.balance)} />
            <Stat title="Available balance" value={money(w.available)} />
            <Stat title="Reserved balance" value={money(w.reserved)} />
          </Grid>
        )}
      </Query>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Add or withdraw money">
          <Tabs value={mode} onChange={(v) => { setMode(v); form.reset(); }} items={[["deposit", "Deposit"], ["withdraw", "Withdraw"]]}>
            <TabsContent value={mode}>
              <form className="space-y-3" noValidate onSubmit={form.handleSubmit((v) => {
                const value = Number(v.amount);
                if (out && value > Number(wallet.data?.available ?? 0)) form.setError("amount", { message: "That is more than your available balance." });
                else setAmount(value);
              })}>
                <Input label="Amount (Rs)" inputMode="decimal" {...form.register("amount")} error={form.formState.errors.amount?.message} />
                <div className="flex flex-wrap gap-2">
                  {[1000, 5000, 10000, 50000].map((v) => (
                    <Button key={v} size="sm" variant="outline" onClick={() => form.setValue("amount", String(v), { shouldValidate: true })}>{int(v)}</Button>
                  ))}
                </div>
                {out && <p className="text-sm text-muted">You can withdraw up to {money(wallet.data?.available)}.</p>}
                <Button type="submit" className="w-full">{out ? "Withdraw" : "Deposit"}</Button>
              </form>
            </TabsContent>
          </Tabs>
        </Card>
        <Card title="Start again">
          <p className="mb-3 text-sm text-muted">Cancels pending orders, removes all holdings and restores the starting balance.</p>
          <Button variant="danger" onClick={() => setResetting(true)}>Reset wallet</Button>
        </Card>
      </div>
      <Card title="Transaction history" className="hide-page-scrollbar">
        <Tabs value={history} onChange={setHistory} items={[["capital", "Capital transactions"], ["trade", "Trade transactions"]]}>
          <TabsContent value={history}>
            <Query query={transactions}>
              {(rows) => (
                <DataTable key={history} rows={rows.filter((t) => isTrade(t) === (history === "trade"))}
                  columns={history === "trade" ? columns : capitalColumns} rowKey={(t) => t.id} pageSize={20}
                  empty={history === "trade" ? "No trade transactions yet." : "No capital transactions yet."} />
              )}
            </Query>
          </TabsContent>
        </Tabs>
      </Card>
      <Confirm open={amount !== null} onClose={() => setAmount(null)} title={out ? "Confirm withdrawal" : "Confirm deposit"}
        action={out ? "Withdraw" : "Deposit"} description={`${out ? "Withdraw" : "Add"} ${money(amount)} of virtual money?`}
        busy={move.isPending} onConfirm={() => amount && move.mutate(amount)} />
      <Confirm open={resetting} onClose={() => setResetting(false)} title="Reset your wallet?" action="Reset wallet" danger
        description="All holdings and pending orders will be removed. This cannot be undone." busy={reset.isPending} onConfirm={() => reset.mutate()} />
    </>
  );
}
