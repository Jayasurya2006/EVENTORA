import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { bookingIdSchema, myBookingsSchema } from '../validators/booking.validator';

export function bookingRoutes(): Router {
  const router = Router();
  router.use(authenticate);
  router.get('/me', validate(myBookingsSchema), bookingController.mine);
  router.get('/:id', validate(bookingIdSchema), bookingController.getOne);
  router.post('/:id/cancel', validate(bookingIdSchema), bookingController.cancel);
  return router;
}
