import jwt from 'jsonwebtoken';
import { signToken, verifyToken } from '../../src/utils/jwt';

describe('jwt utils', () => {
  it('round-trips user id and role claims', () => {
    const token = signToken({ id: 'u-1', role: 'ADMIN' });
    expect(verifyToken(token)).toMatchObject({ id: 'u-1', role: 'ADMIN' });
  });

  it('rejects a token signed with a different secret', () => {
    const forged = jwt.sign({ role: 'ADMIN' }, 'some-other-secret-some-other-secret-12', {
      subject: 'u-1',
    });
    expect(() => verifyToken(forged)).toThrow(expect.objectContaining({ status: 401 }));
  });

  it('reports expired tokens distinctly', () => {
    const expired = jwt.sign({ role: 'USER' }, process.env.JWT_SECRET as string, {
      subject: 'u-1',
      expiresIn: -10,
    });
    expect(() => verifyToken(expired)).toThrow(expect.objectContaining({ code: 'TOKEN_EXPIRED' }));
  });

  it('rejects malformed tokens', () => {
    expect(() => verifyToken('not.a.jwt')).toThrow(expect.objectContaining({ status: 401 }));
  });
});
