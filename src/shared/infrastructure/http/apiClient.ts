import { env } from '@shared/config/env';
import { AppError, type AppErrorCode } from '@shared/errors/AppError';
import { withTimeout } from '@shared/utils/withTimeout';

export interface ApiAuth {
  getAccessToken(): Promise<string | null>;
  onUnauthorized(): void;
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
}

let apiAuth: ApiAuth | null = null;

/** Called once at bootstrap by the sign-in feature. */
export function configureApiAuth(auth: ApiAuth | null): void {
  apiAuth = auth;
}

function codeForStatus(status: number): AppErrorCode {
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 409) return 'CONFLICT';
  if (status === 400 || status === 422) return 'VALIDATION';
  return 'UNKNOWN';
}

function buildUrl(path: string, query?: ApiRequestOptions['query']): string {
  const url = new URL(`${env.apiBaseUrl}${path}`, window.location.origin);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as { error?: { message?: string } };
    return payload.error?.message ?? '';
  } catch {
    return '';
  }
}

/** JSON request against the INSURE AI API with timeout, cancellation and error mapping. */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = 'GET', query, body, signal, timeoutMs = 15_000 } = options;
  const token = await apiAuth?.getAccessToken();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await withTimeout(
    async (requestSignal) => {
      try {
        return await fetch(buildUrl(path, query), {
          method,
          headers,
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: requestSignal,
        });
      } catch (error) {
        if (requestSignal.aborted) throw error;
        throw new AppError('NETWORK', 'Network request failed', { cause: error });
      }
    },
    timeoutMs,
    signal,
  );

  if (!response.ok) {
    const code = codeForStatus(response.status);
    if (code === 'UNAUTHORIZED') apiAuth?.onUnauthorized();
    throw new AppError(code, await readErrorMessage(response));
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
