import type { Num } from "@/types";

const two = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const has = (v: Num | null | undefined): v is Num => v !== null && v !== undefined && v !== "" && !Number.isNaN(Number(v));

export const num = (v: Num | null | undefined) => (has(v) ? two.format(Number(v)) : "—");
export const int = (v: Num | null | undefined) => (has(v) ? whole.format(Number(v)) : "—");
export const money = (v: Num | null | undefined) => (has(v) ? `Rs ${two.format(Number(v))}` : "—");
export const signed = (v: Num | null | undefined, suffix = "") =>
  has(v) ? `${Number(v) > 0 ? "+" : ""}${two.format(Number(v))}${suffix}` : "—";

/** All times are shown in Nepal time. Times without a zone are shown as sent. */
export function dateTime(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const zoned = /(Z|[+-]\d\d:\d\d)$/.test(value);
  return date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", ...(zoned && { timeZone: "Asia/Kathmandu" }) });
}
