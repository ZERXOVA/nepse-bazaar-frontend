import type { Allocation, Behaviour, Overview, Risk, StockStat } from "@/types";
import { api } from "./client";

export const getPerformance = () => api.get<Overview>("analytics/performance/");
export const getAllocation = () => api.get<Allocation>("analytics/allocation/");
export const getRisk = () => api.get<Risk>("analytics/risk/");
export const getStockStats = () => api.get<StockStat[]>("analytics/stocks/");
export const getBehaviour = () => api.get<Behaviour>("analytics/trading-behaviour/");
