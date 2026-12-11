import type { Request, Response } from 'express';
import { authorize } from '../../src/middleware/authorize';

function run(role: 'USER' | 'ADMIN' | undefined, allowed: ('USER' | 'ADMIN')[]) {
  const next = jest.fn();
  const req = { user: role ? { id: 'u', role } : undefined } as unknown as Request;
  authorize(...allowed)(req, {} as Response, next);
  return next.mock.calls[0]?.[0];
}

describe('authorize middleware', () => {
  it('allows a permitted role', () => expect(run('ADMIN', ['ADMIN'])).toBeUndefined());
  it('forbids a role that is not permitted (403)', () =>
    expect(run('USER', ['ADMIN'])).toMatchObject({ status: 403, code: 'FORBIDDEN' }));
  it('rejects a request with no authenticated user (401)', () =>
    expect(run(undefined, ['ADMIN'])).toMatchObject({ status: 401 }));
});
