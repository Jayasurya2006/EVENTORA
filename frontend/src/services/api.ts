import axios, { AxiosError } from 'axios';
import { API_BASE_URL } from '../lib/config';

export const TOKEN_KEY = 'eventora.token';

export const api = axios.create({ baseURL: API_BASE_URL, timeout: 15000 });

let unauthorizedHandler: (() => void) | null = null;
/** AuthContext registers a callback so an expired session logs the user out gracefully. */
export function setUnauthorizedHandler(fn: (() => void) | null) {
  unauthorizedHandler = fn;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError<ApiErrorBody>) => {
    const code = error.response?.data?.error?.code;
    const hadToken = Boolean(localStorage.getItem(TOKEN_KEY));
    if (
      error.response?.status === 401 &&
      hadToken &&
      (code === 'TOKEN_EXPIRED' || code === 'UNAUTHENTICATED')
    ) {
      unauthorizedHandler?.();
    }
    return Promise.reject(error);
  },
);

export interface ApiErrorBody {
  success: false;
  error: { code: string; message: string; details?: { path: string; message: string }[] };
}

/** Turns any thrown value into a message that is safe and helpful to show a person. */
export function getErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) return 'Cannot reach the server. Check your connection and try again.';
    const body = error.response.data?.error;
    if (body?.details?.length) return body.details.map((d) => d.message).join(' ');
    if (body?.message) return body.message;
    if (error.response.status === 429) return 'Too many attempts. Please wait a moment.';
  }
  return fallback;
}

export function getErrorCode(error: unknown): string | undefined {
  return axios.isAxiosError<ApiErrorBody>(error) ? error.response?.data?.error?.code : undefined;
}
