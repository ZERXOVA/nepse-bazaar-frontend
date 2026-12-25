import { useAuth } from "@/stores/auth";
import type { Tokens } from "@/types";

const BASE = `${(process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000").replace(/\/$/, "")}/api/`;

export class ApiError extends Error {
  constructor(message: string, public status: number, public fields: Record<string, string> = {}) {
    super(message);
  }
}

/** DRF errors look like {detail: "..."} or {field: ["..."]}. */
function toError(body: unknown, status: number) {
  const fields: Record<string, string> = {};
  if (body && typeof body === "object") {
    for (const [key, value] of Object.entries(body)) {
      if (key !== "code" && key !== "messages") fields[key] = Array.isArray(value) ? value.join(" ") : String(value);
    }
  }
  const message = Object.entries(fields)
    .map(([key, value]) => (key === "detail" || key === "non_field_errors" ? value : `${key.replace("_", " ")}: ${value}`))
    .join(" ");
  return new ApiError(message || `The request failed (${status}).`, status, fields);
}

async function send(path: string, init: RequestInit, token: string | null) {
  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  try {
    return await fetch(BASE + path, { ...init, headers });
  } catch {
    throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
  }
}

let refreshing: Promise<string | null> | null = null;

/** Only one refresh runs at a time, also across browser tabs, because refresh tokens are single-use. */
function refreshAccess(failed: string | null) {
  const run = async () => {
    await useAuth.persist.rehydrate(); // another tab may already have refreshed
    const { access, refresh, setTokens, clear } = useAuth.getState();
    if (access && access !== failed) return access;
    if (!refresh) return null;
    const response = await send("auth/token/refresh/", { method: "POST", body: JSON.stringify({ refresh }) }, null);
    if (!response.ok) {
      if (response.status === 401) clear();
      return null;
    }
    const tokens = (await response.json()) as Tokens;
    setTokens(tokens);
    return tokens.access;
  };
  refreshing ??= (async () => {
    try {
      return navigator.locks ? await navigator.locks.request("nepse-refresh", run) : await run();
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

async function request(path: string, init: RequestInit = {}, auth = true) {
  const token = auth ? useAuth.getState().access : null;
  let response = await send(path, init, token);
  if (response.status === 401 && auth) {
    const fresh = await refreshAccess(token);
    if (fresh) response = await send(path, init, fresh); // retried once only
  }
  if (!response.ok) throw toError(await response.json().catch(() => null), response.status);
  return response;
}

async function json<T>(path: string, method = "GET", body?: unknown, auth = true): Promise<T> {
  const response = await request(path, { method, body: body === undefined ? undefined : JSON.stringify(body) }, auth);
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export const api = {
  get: <T>(path: string) => json<T>(path),
  post: <T>(path: string, body: unknown = {}) => json<T>(path, "POST", body),
  patch: <T>(path: string, body: unknown) => json<T>(path, "PATCH", body),
  delete: <T>(path: string, body?: unknown) => json<T>(path, "DELETE", body),
  anonymous: <T>(path: string, body: unknown) => json<T>(path, "POST", body, false),
  blob: async (path: string) => (await request(path)).blob(),
};
