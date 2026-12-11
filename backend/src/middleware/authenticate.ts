import type { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { AppError } from '../utils/app-error';
import { userRepository } from '../repositories/user.repository';

/** Verifies the Bearer token, then re-loads the user so deleted users / changed roles take effect. */
export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return next(AppError.unauthenticated());

  try {
    const claims = verifyToken(header.slice(7).trim());
    const user = await userRepository.findById(claims.id);
    if (!user) return next(AppError.unauthenticated('Account no longer exists'));
    req.user = { id: user.id, role: user.role }; // role from the DB, not from the client
    next();
  } catch (err) {
    next(err);
  }
}
