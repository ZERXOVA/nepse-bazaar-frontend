import type { Portfolio } from "@/types";
import { api } from "./client";

export const getPortfolio = () => api.get<Portfolio>("portfolio/");
