"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDownToLine, ArrowUpFromLine, SlidersHorizontal, Zap } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Preferences } from "@/components/layout/account-menu";
import { Confirm } from "@/components/shared/confirm";
import { Details } from "@/components/shared/values";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectMenu } from "@/components/ui/select-menu";
import { StockPicker } from "@/components/ui/stock-picker";
import { placeOrder, previewOrder } from "@/lib/api/trading";
import { getWallet } from "@/lib/api/wallet";
import { money } from "@/lib/formatters";
import type { OrderInput, Side } from "@/types";

const schema = z
  .object({
    symbol: z.string().trim().min(1, "Choose a stock").transform((v) => v.toUpperCase()),
    side: z.enum(["BUY", "SELL"]),
    order_type: z.enum(["MARKET", "LIMIT"]),
    quantity: z.string().regex(/^[1-9]\d*$/, "Enter a whole number above 0"),
    limit_price: z.string(),
  })
  .refine((v) => v.order_type === "MARKET" || /^(?=.*[1-9])\d+(\.\d{1,2})?$/.test(v.limit_price), {
    path: ["limit_price"], message: "Enter a price above 0 with up to 2 decimals",
  });

function toOrder(values: unknown): OrderInput | null {
  const parsed = schema.safeParse(values);
  if (!parsed.success) return null;
  const { quantity, limit_price, ...rest } = parsed.data;
  return { ...rest, quantity: Number(quantity), ...(rest.order_type === "LIMIT" && { limit_price: Number(limit_price) }) };
}

export function OrderForm({ symbol = "", side = "BUY", onDone, onSymbolChange }:
  { symbol?: string; side?: Side; onDone?: () => void; onSymbolChange?: (symbol: string) => void }) {
  const client = useQueryClient();
  const [pending, setPending] = useState<OrderInput | null>(null);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { symbol, side, order_type: "MARKET" as const, quantity: "", limit_price: "" },
  });
  const values = useWatch({ control: form.control });
  const order = toOrder(values);
  const wallet = useQuery({ queryKey: ["wallet"], queryFn: getWallet });
  // The server calculates the estimate, so the fee rules live in one place.
  const preview = useQuery({ queryKey: ["preview", order], queryFn: () => previewOrder(order!), enabled: !!order, staleTime: 0 });
  const submit = useMutation({
    mutationFn: placeOrder,
    onSuccess: (result) => {
      if (result.status === "EXECUTED") toast.success(`${result.side} ${result.quantity} ${result.symbol} executed`);
      else toast.info(`Order is pending. ${result.note}`);
      setPending(null);
      form.reset({ ...form.getValues(), quantity: "", limit_price: "" });
      onDone?.();
      return client.invalidateQueries();
    },
    onSettled: () => setPending(null),
  });
  const errors = form.formState.errors;
  const p = order ? preview.data : undefined;
  const estimate = p && order && (
    <Details items={[["Price used", money(p.price)], ["Order value", money(p.gross)], ["Estimated charges", money(p.total_charges)],
      [order.side === "BUY" ? "Estimated total" : "You would receive", money(p.total)],
      ...(order.side === "SELL" ? [["Shares you can sell", p.available_quantity] as [string, number]] : [])]} />
  );

  return (
    <form className="space-y-3" noValidate onSubmit={form.handleSubmit(() => setPending(toOrder(form.getValues())))}>
      <StockPicker label="Stock" value={values.symbol ?? ""} readOnly={!!onDone} error={errors.symbol?.message}
        onChange={(v) => { form.setValue("symbol", v, { shouldValidate: form.formState.isSubmitted }); onSymbolChange?.(v); }} />
      <div className="grid grid-cols-2 gap-3">
        <SelectMenu label="Side" value={values.side ?? "BUY"} onChange={(v) => form.setValue("side", v as Side)} options={[
          { value: "BUY", label: "BUY", hint: "Add shares", icon: <ArrowDownToLine className="size-4" />, tone: "buy" },
          { value: "SELL", label: "SELL", hint: "Sell your shares", icon: <ArrowUpFromLine className="size-4" />, tone: "sell" },
        ]} />
        <SelectMenu label="Order type" value={values.order_type ?? "MARKET"}
          onChange={(v) => form.setValue("order_type", v as "MARKET")} options={[
            { value: "MARKET", label: "Market", hint: "Latest price", icon: <Zap className="size-4" /> },
            { value: "LIMIT", label: "Limit", hint: "Your price or better", icon: <SlidersHorizontal className="size-4" /> },
          ]} />
      </div>
      <Input label="Quantity" inputMode="numeric" {...form.register("quantity")} error={errors.quantity?.message} />
      {values.order_type === "LIMIT" && (
        <Input label="Limit price (Rs)" inputMode="decimal" {...form.register("limit_price")} error={errors.limit_price?.message} />
      )}
      <Details items={[["Available balance", money(wallet.data?.available)], ["Reserved balance", money(wallet.data?.reserved)]]} />
      <Preferences />
      <div aria-live="polite" className="rounded-lg bg-bg p-3 text-sm">
        {order && preview.isError ? <p className="text-negative">{preview.error.message}</p>
          : estimate ?? <p className="text-muted">{order ? "Getting estimate…" : "Fill in the order to see an estimate."}</p>}
        {p?.stale && <p className="text-amber-800">This estimate uses an old cached price.</p>}
        {p && !p.market_open && order?.order_type === "MARKET" && <p className="text-muted">The market is closed, so this order will wait.</p>}
      </div>
      <Button type="submit" variant={values.side === "SELL" ? "danger" : "primary"} className="h-12 w-full rounded-xl text-base font-bold"
        disabled={!!order && preview.isFetching}>Review {values.side === "SELL" ? "SELL" : "BUY"} order</Button>
      <Confirm open={!!pending} onClose={() => setPending(null)} onConfirm={() => pending && submit.mutate(pending)} busy={submit.isPending}
        title={`Confirm ${pending?.side} order`} action="Place order"
        description={pending ? `${pending.order_type} ${pending.side} ${pending.quantity} ${pending.symbol}${pending.limit_price ? ` at Rs ${pending.limit_price}` : ""}. The final price and charges are set when it executes.` : ""}>
        {estimate}
      </Confirm>
    </form>
  );
}
