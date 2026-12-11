import type { AxiosAdapter, AxiosError } from 'axios';
import {
  api,
  getErrorCode,
  getErrorMessage,
  setUnauthorizedHandler,
  TOKEN_KEY,
} from '../src/services/api';

function failWith(status: number, body: unknown): AxiosAdapter {
  return (config) =>
    Promise.reject({
      isAxiosError: true,
      config,
      response: { status, data: body, headers: {}, config, statusText: '' },
    } as unknown as AxiosError);
}

describe('api client', () => {
  afterEach(() => {
    localStorage.clear();
    setUnauthorizedHandler(null);
  });

  it('attaches the stored token as a Bearer header', async () => {
    localStorage.setItem(TOKEN_KEY, 'abc.def.ghi');
    let seen = '';
    api.defaults.adapter = (config) => {
      seen = String(config.headers.Authorization);
      return Promise.resolve({ data: {}, status: 200, statusText: 'OK', headers: {}, config });
    };
    await api.get('/x');
    expect(seen).toBe('Bearer abc.def.ghi');
  });

  it('logs the user out gracefully when the token has expired', async () => {
    localStorage.setItem(TOKEN_KEY, 'old');
    const onExpired = jest.fn();
    setUnauthorizedHandler(onExpired);
    api.defaults.adapter = failWith(401, {
      success: false,
      error: { code: 'TOKEN_EXPIRED', message: 'expired' },
    });
    await expect(api.get('/bookings/me')).rejects.toBeDefined();
    expect(onExpired).toHaveBeenCalledTimes(1);
  });

  it('does NOT trigger logout for a failed login (no token involved)', async () => {
    const onExpired = jest.fn();
    setUnauthorizedHandler(onExpired);
    api.defaults.adapter = failWith(401, {
      success: false,
      error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
    });
    await expect(api.post('/auth/login', {})).rejects.toBeDefined();
    expect(onExpired).not.toHaveBeenCalled();
  });

  it('turns server errors into friendly messages', async () => {
    api.defaults.adapter = failWith(409, {
      success: false,
      error: { code: 'INSUFFICIENT_SEATS', message: 'Only 2 seat(s) remaining' },
    });
    const err = await api.get('/x').catch((e: unknown) => e);
    expect(getErrorMessage(err)).toBe('Only 2 seat(s) remaining');
    expect(getErrorCode(err)).toBe('INSUFFICIENT_SEATS');
    expect(getErrorMessage(new Error('boom'))).toMatch(/something went wrong/i);
  });

  it('explains network failures', async () => {
    api.defaults.adapter = () => Promise.reject({ isAxiosError: true, response: undefined });
    const err = await api.get('/x').catch((e: unknown) => e);
    expect(getErrorMessage(err)).toMatch(/cannot reach the server/i);
  });
});
