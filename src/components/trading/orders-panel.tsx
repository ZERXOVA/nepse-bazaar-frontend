"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { StockName } from "@/components/markets/columns";
import { Confirm } from "@/components/shared/confirm";
import { DataTable, Pager, type Column } from "@/components/shared/data-table";
import { Query } from "@/components/shared/states";
import { EditOrder, OrderDetails } from "@/components/trading/order-dialogs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { TypeBadge } from "@/components/wallet/transaction";
import { cancelOrder, getOrders } from "@/lib/api/trading";
import { dateTime, money } from "@/lib/formatters";
import type { Order, OrderStatus } from "@/types";

export function OrdersPanel() {
  const client = useQueryClient();
  const [status, setStatus] = useState<OrderStatus>("PENDING");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<{ type: "view" | "edit" | "cancel"; order: Order } | null>(null);
  const close = () => setOpen(null);
  const orders = useQuery({ queryKey: ["orders", status, page], queryFn: () => getOrders(status, page) });
  const cancel = useMutation({
    mutationFn: cancelOrder,
    onSuccess: () => toast.success("Order cancelled"),
    onSettled: () => { close(); return client.invalidateQueries(); },
  });

  const columns: Column<Order>[] = [
    { title: "Stock", cell: (o) => <StockName symbol={o.symbol} /> },
    { title: "Order", cell: (o) => (
      <span className="inline-flex items-center gap-2"><TypeBadge type={o.side} /><span className="text-xs text-muted">{o.order_type === "LIMIT" ? "Limit" : "Market"}</span></span>
    ) },
    { title: "Quantity", cell: (o) => <span className="font-mono">{o.quantity}</span> },
    { title: "Limit price", cell: (o) => <span className="font-mono">{money(o.limit_price)}</span> },
    { title: "Date", cell: (o) => dateTime(o.created_at) },
    { title: "Status", cell: (o) => <span title={o.note}>{o.status}{o.note && <span className="block text-xs text-muted">{o.note}</span>}</span> },
    { title: "Actions", cell: (o) => (
      <div className="flex flex-wrap gap-1">
        <Button size="sm" variant="outline" onClick={() => setOpen({ type: "view", order: o })}>View</Button>
        {o.status === "PENDING" && <>
          <Button size="sm" variant="outline" onClick={() => setOpen({ type: "edit", order: o })}>Edit</Button>
          <Button size="sm" variant="ghost" className="text-negative" onClick={() => setOpen({ type: "cancel", order: o })}>Cancel</Button>
        </>}
      </div>
    ) },
  ];

  return (
    <Card title="Your orders">
      <Tabs value={status} onChange={(v) => { setStatus(v as OrderStatus); setPage(1); }}
        items={[["PENDING", "Pending"], ["EXECUTED", "Executed"], ["CANCELLED", "Cancelled"]]}>
        <TabsContent value={status}>
          <Query query={orders}>
            {(r) => (
              <>
                <DataTable rows={r.results} columns={columns} rowKey={(o) => o.id} pageSize={20} empty={`No ${status.toLowerCase()} orders.`} />
                {r.count > 20 && <Pager page={page} pages={Math.ceil(r.count / 20)} onChange={setPage} />}
              </>
            )}
          </Query>
        </TabsContent>
      </Tabs>
      <Dialog open={open?.type === "view"} onClose={close} title="Order details">{open && <OrderDetails id={open.order.id} />}</Dialog>
      <Dialog open={open?.type === "edit"} onClose={close} title={`Edit order for ${open?.order.symbol}`}>
        {open && <EditOrder order={open.order} done={close} />}
      </Dialog>
      <Confirm open={open?.type === "cancel"} onClose={close} danger action="Cancel order" title="Cancel this order?"
        description="Its reserved cash or shares will be released." busy={cancel.isPending}
        onConfirm={() => open && cancel.mutate(open.order.id)} />
    </Card>
  );
}
