import type { Page, Wallet, WalletTransaction } from "@/types";
import { api } from "./client";

export const getWallet = () => api.get<Wallet>("wallet/");
export const setCharges = (simulate_charges: boolean) => api.patch<Wallet>("wallet/", { simulate_charges });
export const getTransactions = (page = 1) => api.get<Page<WalletTransaction>>(`wallet/transactions/?page=${page}`);
/** Reads every page, so the history can be grouped by kind without changing the backend. */
export async function getAllTransactions() {
  const all: WalletTransaction[] = [];
  for (let page = 1; ; page++) {
    const { results, next } = await getTransactions(page);
    all.push(...results);
    if (!next) return all;
  }
}
export const deposit = (amount: number) => api.post<Wallet>("wallet/deposit/", { amount });
export const withdraw = (amount: number) => api.post<Wallet>("wallet/withdraw/", { amount });
export const resetWallet = () => api.post<Wallet>("wallet/reset/");
