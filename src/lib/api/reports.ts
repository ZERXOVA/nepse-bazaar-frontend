import type { Monthly, Row } from "@/types";
import { api } from "./client";

export type ReportName = "portfolio" | "trading" | "pnl" | "wallet" | "monthly";

export type Range = { from?: string; to?: string };
const query = (range: Range) => new URLSearchParams(Object.entries(range).filter(([, v]) => v)).toString();

export const getReport = (name: ReportName, range: Range = {}) => api.get<{ rows: Row[] }>(`reports/${name}/?${query(range)}`);
export const getStockReport = (symbol: string) => api.get<{ rows: Row[] }>(`reports/stocks/${symbol}/`);
export const getMonthly = () => api.get<{ rows: Monthly[] }>("reports/monthly/");

export async function downloadReport(name: ReportName, format: "pdf" | "csv", range: Range = {}) {
  const url = URL.createObjectURL(await api.blob(`reports/export/${format}/?type=${name}&${query(range)}`));
  const link = Object.assign(document.createElement("a"), { href: url, download: `${name}-report.${format}` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
