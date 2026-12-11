import type { Request, Response, NextFunction } from 'express';
import type { ZodType } from 'zod';

/** Parses {body, query, params} against a schema; results land on req.valid. */
export function validate(schema: ZodType) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse({ body: req.body, query: req.query, params: req.params });
    if (!result.success) return next(result.error);
    req.valid = result.data as Request['valid'];
    next();
  };
}

export function valid<T>(req: Request, part: 'body' | 'query' | 'params'): T {
  return (req.valid?.[part] ?? {}) as T;
}
