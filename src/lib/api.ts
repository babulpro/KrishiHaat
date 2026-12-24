import { apiUrl } from "@/lib/env";

export type QueryValue = string | number | boolean | null | undefined;

export interface ApiFieldError {
  path?: string;
  message?: string;
}

export class ApiClientError extends Error {
  status: number;
  errors?: ApiFieldError[];

  constructor(
    message: string,
    status: number,
    errors?: ApiFieldError[],
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.errors = errors;
  }
}

let authToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setAuthToken(token?: string | null) {
  authToken = token?.trim() ? token.trim() : null;
}

export function getAuthToken() {
  return authToken;
}

export function clearAuthToken() {
  authToken = null;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function extractErrors(value: unknown): ApiFieldError[] | undefined {
  if (!isRecord(value) || !Array.isArray(value.errors)) return undefined;

  return value.errors.flatMap((item): ApiFieldError[] => {
    if (!isRecord(item)) return [];
    return [
      {
        path: typeof item.path === "string" ? item.path : undefined,
        message: typeof item.message === "string" ? item.message : undefined,
      },
    ];
  });
}

export function toQueryString(
  query?: Record<string, QueryValue>,
) {
  const params = new URLSearchParams();

  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    params.set(key, String(value));
  });

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}

function friendlyErrorMessage(message: string | undefined) {
  const raw = message?.trim() ?? "";
  if (!raw) return "Something went wrong. Please try again.";
  if (/\btoken\b|jwt|session (?:has )?expired/i.test(raw)) {
    return "Your session has expired. Please log in again.";
  }
  if (/unauthori[sz]ed|login required/i.test(raw)) {
    return "Please log in to continue.";
  }
  if (/forbidden/i.test(raw)) {
    return "You don’t have permission to do that.";
  }
  if (/internal server|server error|mongodb|mongoose|econn|enotfound|stack trace/i.test(raw)) {
    return "Something went wrong. Please try again.";
  }
  return raw;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  let payload: unknown = null;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      throw new ApiClientError(
        "Something went wrong. Please try again.",
        response.status,
      );
    }
  }

  const isFailure =
    !response.ok ||
    (isRecord(payload) && payload.success === false);

  if (isFailure) {
    const message =
      isRecord(payload) && typeof payload.message === "string"
        ? friendlyErrorMessage(payload.message)
        : "Something went wrong. Please try again.";

    throw new ApiClientError(
      message,
      response.status,
      extractErrors(payload),
    );
  }

  if (isRecord(payload) && payload.data !== undefined) {
    return payload.data as T;
  }

  return payload as T;
}

interface RequestOptions<TBody = unknown>
  extends Omit<RequestInit, "body"> {
  body?: TBody;
  query?: Record<string, QueryValue>;
  auth?: boolean;
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    body,
    query,
    auth = true,
    headers,
    method,
    cache,
    ...rest
  } = options;

  const finalHeaders = new Headers(headers);

  if (body !== undefined) {
    finalHeaders.set("Content-Type", "application/json");
  }

  if (auth && authToken) {
    finalHeaders.set("Authorization", `Bearer ${authToken}`);
  }

  let response: Response;
  try {
    response = await fetch(
      `${apiUrl(path)}${toQueryString(query)}`,
      {
        ...rest,
        method: method ?? (body !== undefined ? "POST" : "GET"),
        headers: finalHeaders,
        credentials: "include",
        cache: cache ?? "no-store",
        body: body !== undefined ? JSON.stringify(body) : undefined,
      },
    );
  } catch {
    throw new ApiClientError(
      "Could not connect. Please check your internet connection and try again.",
      0,
    );
  }

  if (response.status === 401 && auth && authToken && unauthorizedHandler) {
    unauthorizedHandler();
  }

  return parseResponse<T>(response);
}

export function apiGet<T>(
  path: string,
  options: Omit<RequestOptions, "body" | "method"> = {},
) {
  return request<T>(path, { ...options, method: "GET" });
}

export function apiPost<T, TBody = unknown>(
  path: string,
  body?: TBody,
  options: Omit<RequestOptions<TBody>, "body" | "method"> = {},
) {
  return request<T>(path, { ...options, method: "POST", body });
}

export function apiPatch<T, TBody = unknown>(
  path: string,
  body?: TBody,
  options: Omit<RequestOptions<TBody>, "body" | "method"> = {},
) {
  return request<T>(path, { ...options, method: "PATCH", body });
}

export function apiDelete<T>(
  path: string,
  options: Omit<RequestOptions, "body" | "method"> = {},
) {
  return request<T>(path, { ...options, method: "DELETE" });
}

/**
 * BetterAuth endpoints use the session cookie only.
 * They must not receive the app JWT.
 */
export function authRequest<T>(
  path: string,
  options: Omit<RequestOptions, "auth"> = {},
) {
  return request<T>(path, { ...options, auth: false });
}
