import type { Role } from '@prisma/client';
import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error';

/** Use after `authenticate`. Allows the request only for the listed roles. */
export function authorize(...allowed: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(AppError.unauthenticated());
    if (!allowed.includes(req.user.role)) return next(AppError.forbidden());
    next();
  };
}
