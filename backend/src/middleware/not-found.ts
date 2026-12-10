import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error';

export function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(AppError.notFound(`Route ${req.method} ${req.path} not found`));
}
