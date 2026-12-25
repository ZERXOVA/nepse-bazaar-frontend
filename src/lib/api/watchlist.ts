import type { WatchItem } from "@/types";
import { api } from "./client";

export const getWatchlist = () => api.get<WatchItem[]>("watchlist/");
export const addWatch = (symbol: string) => api.post<void>(`watchlist/${symbol}/`);
export const removeWatch = (symbol: string) => api.delete<void>(`watchlist/${symbol}/`);
