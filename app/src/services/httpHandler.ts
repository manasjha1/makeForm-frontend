/**
 * @file request.ts
 * @description Universal entry point for every API call in the application.
 * All requests — from services, hooks, anywhere — go through this one function.
 *
 * Usage:
 *   request({ url: '/users' })
 *   request({ url: '/users/123', method: 'PATCH', body: { name: 'John' } })
 *   request({ url: '/upload', method: 'POST', file: formData })
 */

import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type Method,
} from "axios";
import API_URLS from "../config/apiBook";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type ResponseType = "json" | "blob" | "text";

export interface RequestConfig {
  /** Endpoint path — e.g. '/users' or '/users/123' */
  url: string;

  /** HTTP method — defaults to 'GET' */
  method?: Method;

  /** Request body for POST / PUT / PATCH */
  body?: unknown;

  /** Query params — appended to the URL automatically */
  params?: Record<string, unknown>;

  /** Merge or override default headers */
  headers?: Record<string, string>;

  /** File upload — switches Content-Type to multipart/form-data */
  file?: FormData;

  /** Expected response format — defaults to 'json' */
  responseType?: ResponseType;

  /** Override base URL for this request only — e.g. third-party APIs */
  baseURL?: string;

  /** Override timeout for this request only (ms) */
  timeout?: number;

  /** Skip attaching the Authorization header for this request */
  skipAuth?: boolean;

  /** Abort signal for cancellable requests */
  signal?: AbortSignal;
}

export interface ApiResponse<T = unknown> {
  data: T;
  status: number;
  headers: Record<string, string>;
}

export interface ApiError {
  message: string;
  statusCode: number;
  errors?: Record<string, string[]>; // field-level validation errors from server
}

// ─────────────────────────────────────────────────────────────────────────────
// Axios instance
// ─────────────────────────────────────────────────────────────────────────────

export const apiClient = axios.create({
  timeout: 30_000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Request interceptor
// Runs before EVERY outgoing request
// ─────────────────────────────────────────────────────────────────────────────

// Authentication is resolved once in buildHeaders so skipAuth and caller overrides work.

// ─────────────────────────────────────────────────────────────────────────────
// Response interceptor
// Runs after EVERY response — success and error
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// Single-flight token refresh
// ─────────────────────────────────────────────────────────────────────────────

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    let refreshToken: string | null = null;
    try {
      refreshToken = globalThis.localStorage?.getItem("refreshToken") ?? null;
    } catch {
      return null;
    }
    if (!refreshToken) return null;

    try {
      const res = await axios.post(
        API_URLS.AUTH.REFRESH,
        { refreshToken },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          timeout: 15_000,
        },
      );
      const data = res.data?.data ?? res.data;
      const newAccessToken: string | undefined = data?.accessToken;
      const newRefreshToken: string | undefined = data?.refreshToken;

      if (!newAccessToken) return null;

      try {
        globalThis.localStorage?.setItem("token", newAccessToken);
        if (newRefreshToken) {
          globalThis.localStorage?.setItem("refreshToken", newRefreshToken);
        }
      } catch {
        // ignore storage errors
      }
      return newAccessToken;
    } catch {
      try {
        globalThis.localStorage?.removeItem("token");
        globalThis.localStorage?.removeItem("refreshToken");
        globalThis.localStorage?.removeItem("user");
      } catch {
        // ignore storage errors
      }
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config as (AxiosRequestConfig & { _retry?: boolean }) | undefined;
    const status = error.response?.status;
    const isAuthEndpoint =
      typeof originalRequest?.url === "string" &&
      (originalRequest.url.includes("/auth/login") ||
        originalRequest.url.includes("/auth/register") ||
        originalRequest.url.includes("/auth/refresh"));

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint &&
      originalRequest.headers?.Authorization
    ) {
      originalRequest._retry = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        originalRequest.headers = {
          ...originalRequest.headers,
          Authorization: `Bearer ${newToken}`,
        };
        return apiClient.request(originalRequest);
      }
    }

    return Promise.reject(error);
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// buildHeaders
// Merges default headers + optional overrides for every request
// ─────────────────────────────────────────────────────────────────────────────

const buildHeaders = (cfg: RequestConfig): Record<string, string> => {
  const defaults: Record<string, string> = {
    "Content-Type": cfg.file ? "multipart/form-data" : "application/json",
    Accept: "application/json",
  };

  // Strip Content-Type for blob responses
  if (cfg.responseType === "blob") {
    delete defaults["Content-Type"];
  }

  // Auth header — skip if explicitly opted out (e.g. login, public endpoints)
  if (!cfg.skipAuth) {
    let token: string | null = null;
    try { token = globalThis.localStorage?.getItem("token") ?? null; } catch { /* Storage may be blocked by browser settings. */ }
    if (token) defaults["Authorization"] = `Bearer ${token}`;
  }

  // Caller overrides — always win over defaults
  return { ...defaults, ...cfg.headers };
};

export async function apiHandler<T = unknown>(
  cfg: RequestConfig,
): Promise<ApiResponse<T>> {
  const {
    url,
    method = "GET",
    body,
    params,
    file,
    responseType = "json",
    baseURL,
    timeout,
    signal,
  } = cfg;

  const axiosConfig: AxiosRequestConfig = {
    url,
    method,
    params,
    data: file ?? body,
    headers: buildHeaders(cfg),
    responseType,
    signal,
    ...(baseURL && { baseURL }),
    ...(timeout !== undefined && { timeout }),
  };

  try {
    const response = await apiClient.request<T>(axiosConfig);

    return {
      data: response.data,
      status: response.status,
      headers: response.headers as Record<string, string>,
    };
  } catch (err) {
    if (axios.isCancel(err)) throw err;
    const error = err as AxiosError<ApiError>;

    // Normalize error shape so callers always get a consistent object
    const serverError = error.response?.data as { error?: { message?: unknown }; message?: unknown; errors?: unknown } | undefined;
    const candidates = [serverError?.error?.message, serverError?.message, error.message];
    const message = candidates.find((value): value is string => typeof value === "string" && value.trim().length > 0) ?? "Request failed";
    const errors = Object.fromEntries(Object.entries(serverError?.errors && typeof serverError.errors === "object" ? serverError.errors : {}).filter(([, value]) => Array.isArray(value) && value.every(item => typeof item === "string"))) as Record<string, string[]>;
    throw {
      message,
      statusCode: error.response?.status ?? 0,
      errors,
    } satisfies ApiError;
  }
}
