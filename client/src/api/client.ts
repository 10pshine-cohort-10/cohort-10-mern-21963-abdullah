import { tokenStorage } from './tokenStorage';

const FALLBACK = 'Something went wrong';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export const SESSION_EXPIRED_EVENT = 'notes:session-expired';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
}

interface ErrorBody {
  error?: { code?: string; message?: string };
}

function toApiError(res: Response): Promise<ApiError> {
  // Proxies and crashes can answer with HTML, so an unreadable body falls back to defaults
  return res
    .json()
    .catch(() => ({}))
    .then(
      ({ error }: ErrorBody) =>
        new ApiError(res.status, error?.code ?? 'UNKNOWN_ERROR', error?.message ?? FALLBACK),
    );
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body } = options;
  const headers: Record<string, string> = {};
  const token = tokenStorage.get();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Server unreachable');
  }

  if (!res.ok) {
    if (res.status === 401 && token) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    throw await toApiError(res);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  try {
    return (await res.json()) as T;
  } catch {
    throw new ApiError(res.status, 'INVALID_RESPONSE', 'Invalid server response');
  }
}

export function errorMessage(err: unknown): string {
  return err instanceof ApiError ? err.message : FALLBACK;
}
