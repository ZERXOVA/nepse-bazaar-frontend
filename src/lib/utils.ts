import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
export const label = (key: string) => key.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
