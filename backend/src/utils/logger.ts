import pino from 'pino';
import { env } from '../config/env';

export const logger = pino({
  level: env().LOG_LEVEL,
  // Never log credentials or tokens.
  redact: {
    paths: ['req.headers.authorization', 'req.headers.cookie', '*.password', '*.passwordHash'],
    censor: '[REDACTED]',
  },
  ...(env().NODE_ENV === 'development'
    ? { transport: { target: 'pino-pretty', options: { colorize: true } } }
    : {}),
});
