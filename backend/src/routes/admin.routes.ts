import { Router } from 'express';
import { statsController } from '../controllers/stats.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';

export function adminRoutes(): Router {
  const router = Router();
  router.use(authenticate, authorize('ADMIN'));
  router.get('/overview', statsController.overview);
  return router;
}
