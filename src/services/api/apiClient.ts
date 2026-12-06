import { API_BASE_URL } from '../../constants/appConstants';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export async function parseJson<T>(response: Response): Promise<T> {
  const text = await response.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError('Invalid JSON response', response.status);
  }
}

export async function fetchWithRetry(
  path: string,
  init?: RequestInit,
  maxRetries = 3,
): Promise<Response> {
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...init,
        headers: {
          Accept: 'application/json',
          ...init?.headers,
        },
      });

      if (!response.ok) {
        if (response.status >= 500 && attempt < maxRetries) {
          await sleep(2 ** attempt * 400);
          continue;
        }
        throw new ApiError(`Request failed: ${response.status}`, response.status);
      }

      return response;
    } catch (error) {
      lastError = error;
      if (attempt >= maxRetries) {
        break;
      }
      if (error instanceof ApiError && error.status < 500) {
        throw error;
      }
      await sleep(2 ** attempt * 400);
    }
  }

  if (lastError instanceof Error) {
    throw lastError;
  }
  throw new ApiError('Network request failed', 0);
}

export function buildPaginatedPath(
  resource: string,
  pageNumber: number,
  pageSize: number,
): string {
  const params = new URLSearchParams();
  params.set('page[number]', String(pageNumber));
  params.set('page[size]', String(pageSize));
  return `${resource}?${params.toString()}`;
}

export function assertJsonApiData<T>(body: unknown, label: string): T {
  if (!isRecord(body) || !('data' in body)) {
    throw new ApiError(`Malformed ${label} response`, 0);
  }
  return body as T;
}