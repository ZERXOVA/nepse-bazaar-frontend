"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Query } from "@/components/shared/states";
import { Details } from "@/components/shared/values";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { editOrder, getOrder } from "@/lib/api/trading";
import { dateTime, money } from "@/lib/formatters";
import type { Order } from "@/types";

export function OrderDetails({ id }: { id: number }) {
  const query = useQuery({ queryKey: ["order", id], queryFn: () => getOrder(id) });
  return (
    <Query query={query}>
      {(o) => (
        <div className="space-y-3">
          <Details items={[["Order", `${o.order_type} ${o.side} ${o.quantity} ${o.symbol}`], ["Status", o.status],
            ["Limit price", money(o.limit_price)], ["Reserved cash", money(o.reserved_amount)], ["Placed", dateTime(o.created_at)],
            ...(o.note ? [["Note", o.note] as [string, string]] : [])]} />
          {o.trade && (
            <Details items={[["Executed", dateTime(o.trade.executed_at)], ["Price", money(o.trade.price)], ["Value", money(o.trade.gross)],
              ["Commission", money(o.trade.commission)], ["SEBON fee", money(o.trade.sebon_fee)], ["DP fee", money(o.trade.dp_fee)],
              ["Capital gains tax", money(o.trade.capital_gains_tax)], ["Net amount", money(o.trade.net_amount)]]} />
          )}
          <h3 className="text-sm font-semibold">History</h3>
          <ul className="space-y-1 text-sm">
            {o.history?.map((h, i) => <li key={i}><b>{h.action}</b> {h.details} <span className="text-muted">({dateTime(h.created_at)})</span></li>)}
          </ul>
        </div>
      )}
    </Query>
  );
}

export function EditOrder({ order, done }: { order: Order; done: () => void }) {
  const client = useQueryClient();
  const [quantity, setQuantity] = useState(String(order.quantity));
  const [price, setPrice] = useState(order.limit_price ?? "");
  const limit = order.order_type === "LIMIT";
  const save = useMutation({
    mutationFn: () => editOrder(order.id, { quantity: Number(quantity), ...(limit && { limit_price: Number(price) }) }),
    onSuccess: () => { toast.success("Order updated"); done(); return client.invalidateQueries(); },
  });
  const valid = /^[1-9]\d*$/.test(quantity) && (!limit || Number(price) > 0);
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (valid) save.mutate(); }}>
      <Input label="Quantity" inputMode="numeric" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      {limit && <Input label="Limit price (Rs)" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />}
      <Button type="submit" disabled={!valid || save.isPending}>Save changes</Button>
    </form>
  );
}
