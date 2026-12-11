import { Router, type RequestHandler } from 'express';
import { authController } from '../controllers/auth.controller';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import { loginSchema, registerSchema } from '../validators/auth.validator';

export function authRoutes(limiter: RequestHandler): Router {
  const router = Router();
  router.post('/register', limiter, validate(registerSchema), authController.register);
  router.post('/login', limiter, validate(loginSchema), authController.login);
  router.get('/me', authenticate, authController.me);
  return router;
}
