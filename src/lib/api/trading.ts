import type { Order, OrderInput, OrderStatus, Page, Preview, Side } from "@/types";
import { api } from "./client";

export const previewOrder = (body: OrderInput) => api.post<Preview>("trading/preview/", body);
export const placeOrder = ({ side, ...body }: OrderInput) =>
  api.post<Order>(`trading/${side.toLowerCase() as Lowercase<Side>}/`, body);
export const getOrders = (status: OrderStatus, page = 1) =>
  api.get<Page<Order>>(`trading/orders/?status=${status}&page=${page}`);
export const getOrder = (id: number) => api.get<Order>(`trading/orders/${id}/`);
export const editOrder = (id: number, body: { quantity?: number; limit_price?: number }) =>
  api.patch<Order>(`trading/orders/${id}/`, body);
export const cancelOrder = (id: number) => api.delete<Order>(`trading/orders/${id}/`);
