import jwt, { type SignOptions } from 'jsonwebtoken';
import type { Role } from '@prisma/client';
import { env } from '../config/env';
import { AppError } from './app-error';

export interface TokenClaims {
  id: string;
  role: Role;
}

export function signToken(claims: TokenClaims): string {
  return jwt.sign({ role: claims.role }, env().JWT_SECRET, {
    subject: claims.id,
    expiresIn: env().JWT_EXPIRES_IN as SignOptions['expiresIn'],
    algorithm: 'HS256',
  });
}

export function verifyToken(token: string): TokenClaims {
  try {
    const payload = jwt.verify(token, env().JWT_SECRET, { algorithms: ['HS256'] });
    if (typeof payload === 'string' || !payload.sub || !payload.role) {
      throw AppError.unauthenticated('Invalid token');
    }
    return { id: payload.sub, role: payload.role as Role };
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err instanceof jwt.TokenExpiredError) {
      throw new AppError(401, 'TOKEN_EXPIRED', 'Your session has expired. Please sign in again.');
    }
    throw AppError.unauthenticated('Invalid token');
  }
}
