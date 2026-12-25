"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Company logo from public/logos/SYMBOL.png, or the first two letters if there is no file. */
export function StockLogo({ symbol, className }: { symbol: string; className?: string }) {
  const [failed, setFailed] = useState("");
  const box = cn("size-8 shrink-0 rounded-lg", className);
  // A file name cannot hold "/", so GBILD86/87 is saved as GBILD86_87.png.
  const file = encodeURIComponent(symbol.replace("/", "_"));
  if (failed === symbol) {
    return <span aria-hidden className={cn(box, "grid place-items-center bg-light font-mono text-xs font-bold text-dark")}>{symbol.slice(0, 2)}</span>;
  }
  // eslint-disable-next-line @next/next/no-img-element -- small local files; a missing one must fall back to letters
  return <img src={`/logos/${file}.png`} alt="" loading="lazy" onError={() => setFailed(symbol)} className={cn(box, "border border-line bg-white object-contain")} />;
}
