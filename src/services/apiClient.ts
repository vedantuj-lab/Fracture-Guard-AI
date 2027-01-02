import {
  AuthServiceError,
  getInMemoryAccessToken,
  isBackendConfigured,
} from './authService';

const RAW_API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').trim();
export const API_BASE_URL = RAW_API_BASE_URL.replace(/\/+$/, '');

export function buildApiEndpointUrl(path: string): string {
  if (!isBackendConfigured) {
    throw new AuthServiceError(
      'FastAPI backend is not connected. Set VITE_API_BASE_URL to enable live API calls.',
      'BACKEND_NOT_CONFIGURED'
    );
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

export async function authorizedApiFetch<T>(
  path: string,
  init: RequestInit = {},
  options: { forbiddenMessage?: string } = {}
): Promise<T> {
  const url = buildApiEndpointUrl(path);
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getInMemoryAccessToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new AuthServiceError(
      'Unable to reach the FastAPI backend service. Verify the server is running and CORS allows this origin.',
      'BACKEND_UNREACHABLE'
    );
  }

  if (response.status === 401) {
    throw new AuthServiceError(
      'Your session has expired. Please sign in again.',
      'SESSION_EXPIRED',
      401
    );
  }

  if (response.status === 403) {
    throw new AuthServiceError(
      options.forbiddenMessage ??
        'You do not have permission to access this FastAPI resource.',
      'FORBIDDEN',
      403
    );
  }

  const contentType = response.headers.get('content-type') ?? '';
  let data: unknown = {};
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => ({}));
  }

  if (!response.ok) {
    const obj = (data && typeof data === 'object' ? data : {}) as Record<
      string,
      unknown
    >;
    const detail =
      (typeof obj.detail === 'string' && obj.detail) ||
      (typeof obj.message === 'string' && obj.message) ||
      `Backend returned status ${response.status}.`;
    const code =
      response.status === 400 || response.status === 422
        ? 'VALIDATION_ERROR'
        : 'REQUEST_FAILED';
    throw new AuthServiceError(detail, code, response.status);
  }

  return data as T;
}
