import { authClient } from "./auth-client";

const EXPIRY_BUFFER_MS = 60 * 1000;

interface CachedToken {
  token: string;
  expMs: number;
}

let cachedToken: CachedToken | null = null;
let inFlightTokenPromise: Promise<string | null> | null = null;

function getApiBaseUrl(): string {
  const base = process.env.NEXT_PUBLIC_API_URL || "";
  return base.replace(/\/+$/, "");
}

function decodeJwtExpMs(token: string): number {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return 0;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json = atob(padded);
    const payload = JSON.parse(json) as { exp?: number };
    return typeof payload.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

export function clearTokenCache(): void {
  cachedToken = null;
  inFlightTokenPromise = null;
}

async function getAuthToken(): Promise<string | null> {
  if (cachedToken && cachedToken.expMs - Date.now() > EXPIRY_BUFFER_MS) {
    return cachedToken.token;
  }

  if (!inFlightTokenPromise) {
    inFlightTokenPromise = (async () => {
      try {
        const res = await authClient.token();
        const token = res?.data?.token ?? null;
        if (!token) {
          cachedToken = null;
          return null;
        }
        const expMs = decodeJwtExpMs(token);
        cachedToken = { token, expMs };
        return token;
      } catch {
        cachedToken = null;
        return null;
      } finally {
        inFlightTokenPromise = null;
      }
    })();
  }

  return inFlightTokenPromise;
}

export interface ApiClientOptions extends Omit<RequestInit, "body"> {
  auth?: boolean;
  body?: unknown;
}

export async function apiClient<T = unknown>(
  path: string,
  options: ApiClientOptions = {}
): Promise<T> {
  const { auth = true, body, headers: customHeaders, ...rest } = options;

  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const headers = new Headers(customHeaders);

  let serializedBody: BodyInit | undefined;
  if (body !== undefined) {
    if (
      body instanceof FormData ||
      body instanceof Blob ||
      body instanceof URLSearchParams ||
      typeof body === "string"
    ) {
      serializedBody = body;
    } else {
      serializedBody = JSON.stringify(body);
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
    }
  }

  if (auth) {
    const token = await getAuthToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${baseUrl}${normalizedPath}`, {
    ...rest,
    headers,
    body: serializedBody,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  let data: unknown = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => "");
    data = text ? { message: text } : null;
  }

  const serverMessage =
    data && typeof data === "object" && "message" in data && typeof data.message === "string"
      ? data.message
      : null;

  if (response.status === 401 && auth) {
    clearTokenCache();
    if (typeof window !== "undefined") {
      await authClient.signOut().catch(() => {});
    }
    throw new Error(serverMessage || "Session expired. Please log in again.");
  }

  if (!response.ok) {
    throw new Error(serverMessage || `Request failed with status ${response.status}`);
  }

  return data as T;
}
