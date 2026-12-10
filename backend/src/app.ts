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

export function createApp(): Express {
  const app = express();
  const { corsOrigins } = env();

  app.disable('x-powered-by');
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

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
