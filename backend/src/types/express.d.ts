import type { Role } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      /** Set by `authenticate`. Derived from the verified token + database, never from client input. */
      user?: { id: string; role: Role };
      /** Set by `validate`: Zod-parsed (and coerced) request parts. */
      valid?: { body?: unknown; query?: unknown; params?: unknown };
    }
  }
}
export {};
