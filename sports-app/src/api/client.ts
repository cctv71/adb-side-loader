import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios';
import { env } from '@/config/env';
import { storage } from '@/services/storage';
import { STORAGE_KEYS } from '@/constants';

/**
 * Single axios instance for the app. All third-party data is fetched through
 * OUR backend (BFF) so secret provider keys never reach the device. The client
 * only attaches the user's own session token.
 *
 * Built-in resilience:
 *  - timeout
 *  - bearer-token injection
 *  - 401 -> token refresh (single-flight)
 *  - exponential backoff for network errors, 429 (rate limit) and 5xx
 */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly retryable = false,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function createClient(): AxiosInstance {
  const instance = axios.create({
    baseURL: env.apiBaseUrl,
    timeout: env.requestTimeoutMs,
    headers: { 'Content-Type': 'application/json' },
  });

  instance.interceptors.request.use(async (config) => {
    const token = await storage.getSecure(STORAGE_KEYS.authToken);
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  return instance;
}

export const apiClient = createClient();

let refreshing: Promise<string | null> | null = null;

async function refreshSession(): Promise<string | null> {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const refreshToken = await storage.getSecure(STORAGE_KEYS.refreshToken);
    if (!refreshToken) return null;
    try {
      const { data } = await axios.post(`${env.apiBaseUrl}/auth/refresh`, {
        refreshToken,
      });
      await storage.setSecure(STORAGE_KEYS.authToken, data.token);
      await storage.setSecure(STORAGE_KEYS.refreshToken, data.refreshToken);
      return data.token as string;
    } catch {
      await storage.deleteSecure(STORAGE_KEYS.authToken);
      await storage.deleteSecure(STORAGE_KEYS.refreshToken);
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

function isRetryable(error: AxiosError): boolean {
  if (!error.response) return true; // network/timeout
  const s = error.response.status;
  return s === 429 || (s >= 500 && s < 600);
}

function backoffDelay(attempt: number, error: AxiosError): number {
  // Respect Retry-After when the server supplies it (rate limits).
  const retryAfter = error.response?.headers?.['retry-after'];
  if (retryAfter) {
    const secs = Number(retryAfter);
    if (!Number.isNaN(secs)) return secs * 1000;
  }
  const base = 2 ** attempt * 1000; // 2s, 4s, 8s
  return base + Math.random() * 500; // jitter
}

/**
 * Core request wrapper used by all api modules. Handles retries + 401 refresh
 * and normalizes failures into ApiError.
 */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  let attempt = 0;
  let didRefresh = false;

  while (true) {
    try {
      const res = await apiClient.request<T>(config);
      return res.data;
    } catch (err) {
      const error = err as AxiosError<{ message?: string }>;
      const status = error.response?.status;

      if (status === 401 && !didRefresh) {
        didRefresh = true;
        const newToken = await refreshSession();
        if (newToken) continue; // retry once with fresh token
        throw new ApiError('Session expired. Please log in again.', 401);
      }

      if (isRetryable(error) && attempt < env.maxRetries) {
        await sleep(backoffDelay(attempt, error));
        attempt += 1;
        continue;
      }

      throw new ApiError(
        error.response?.data?.message ?? error.message ?? 'Request failed',
        status,
        isRetryable(error),
      );
    }
  }
}
