import type * as T from "@/types";
import { api } from "./client";

const market = <D>(path: string) => api.get<T.Market<D>>(path);

export const getStocks = () => market<T.Stock[]>("market/stocks/?limit=500");
export const getSectorStocks = (sector: string) =>
  market<T.Stock[]>(`market/stocks/?limit=500&sector=${encodeURIComponent(sector)}`);
export const getStock = (s: string) => market<T.Stock>(`market/stocks/${s}/`);
export const getStatus = () => market<T.MarketStatus>("market/status/");
export const getIndices = () => market<T.Index[]>("market/indices/");
export const getSummary = () => market<T.Summary[]>("market/summary/");
export const getSectors = () => market<{ sector: string; stocks: number }[]>("market/sectors/");
export const getGainers = () => market<T.Stock[]>("market/gainers/?limit=5");
export const getLosers = () => market<T.Stock[]>("market/losers/?limit=5");
export const getDepth = () => market<T.Depth>("market/depth/");
export const getHistory = (s: string) => market<T.HistoryPoint[]>(`market/history/${s}/?months=12`);
export const getOhlc = (s: string) => market<T.Ohlc[]>(`market/ohlc/${s}/`);
export const getCompany = (s: string) => market<T.Company>(`companies/${s}/`);
export const getFinancials = (s: string) => market<T.Financial[]>(`companies/${s}/financials/`);
export const getIpos = () => market<{ upcoming: T.Ipo[]; old: T.Ipo[] }>("ipo/");
export const getDividends = (q: string, page: number) =>
  market<T.Dividend[]>(`dividends/?limit=20&page=${page}&search=${encodeURIComponent(q)}`);
export const getNotices = (q: string, page: number) =>
  market<T.Notice[]>(`notices/?limit=20&page=${page}&search=${encodeURIComponent(q)}`);
export const getDisclosures = (q: string, page: number) =>
  market<T.Disclosure[]>(`disclosures/?limit=20&page=${page}&search=${encodeURIComponent(q)}`);
