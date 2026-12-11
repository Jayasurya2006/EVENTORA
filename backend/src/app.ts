import express, { type Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { pinoHttp } from 'pino-http';
import { env } from './config/env';
import { logger } from './utils/logger';
import { sendSuccess } from './utils/api-response';
import { notFound } from './middleware/not-found';
import { errorHandler } from './middleware/error-handler';
import { AppError } from './utils/app-error';
import rateLimit from 'express-rate-limit';
import { authRoutes } from './routes/auth.routes';
import { eventRoutes } from './routes/event.routes';
import { bookingRoutes } from './routes/booking.routes';
import { adminRoutes } from './routes/admin.routes';

export interface AppOptions {
  authRateLimit?: { windowMs: number; max: number };
}

export function createApp(options: AppOptions = {}): Express {
  const app = express();
  const { corsOrigins } = env();

  app.disable('x-powered-by');
  if (env().NODE_ENV === 'production') app.set('trust proxy', 1); // behind Render/Vercel proxies
  app.use(helmet());
  app.use(
    cors({
      origin(origin, cb) {
        // Allow non-browser clients (no Origin header) and allow-listed origins only.
        if (!origin || corsOrigins.includes(origin)) return cb(null, true);
        return cb(new AppError(403, 'FORBIDDEN', 'Origin not allowed by CORS'));
      },
      allowedHeaders: ['Content-Type', 'Authorization'],
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    }),
  );
  app.use(express.json({ limit: '100kb' }));
  if (env().NODE_ENV !== 'test') app.use(pinoHttp({ logger }));

  app.get('/api/health', (_req, res) => {
    sendSuccess(res, { status: 'ok', uptime: process.uptime() });
  });

  const authLimiter = rateLimit({
    windowMs: options.authRateLimit?.windowMs ?? 15 * 60 * 1000,
    limit: options.authRateLimit?.max ?? env().AUTH_RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, _res, next) =>
      next(new AppError(429, 'RATE_LIMITED', 'Too many attempts. Please try again later.')),
  });
  app.use('/api/auth', authRoutes(authLimiter));

  app.use('/api/events', eventRoutes());
  app.use('/api/bookings', bookingRoutes());
  app.use('/api/admin', adminRoutes());

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
