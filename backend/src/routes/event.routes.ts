import { Router } from 'express';
import { eventController } from '../controllers/event.controller';
import { statsController } from '../controllers/stats.controller';
import { bookingController } from '../controllers/booking.controller';
import { bookTicketsSchema } from '../validators/booking.validator';
import { authenticate, optionalAuthenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import {
  addSeatsSchema,
  createEventSchema,
  idParam,
  listEventsSchema,
  searchEventsSchema,
  updateEventSchema,
} from '../validators/event.validator';

export function eventRoutes(): Router {
  const router = Router();
  const admin = [authenticate, authorize('ADMIN')];

  // Public (admins additionally may request past events via ?includePast=true)
  router.get('/', optionalAuthenticate, validate(listEventsSchema), eventController.list);
  router.get('/search', optionalAuthenticate, validate(searchEventsSchema), eventController.list);
  router.get('/:id', validate(idParam), eventController.get);

  // Any signed-in user
  router.post('/:id/book', authenticate, validate(bookTicketsSchema), bookingController.book);

  // ADMIN only
  router.get('/:id/stats', ...admin, validate(idParam), statsController.event);
  router.post('/', ...admin, validate(createEventSchema), eventController.create);
  router.put('/:id', ...admin, validate(updateEventSchema), eventController.update);
  router.delete('/:id', ...admin, validate(idParam), eventController.remove);
  router.post('/:id/add-seats', ...admin, validate(addSeatsSchema), eventController.addSeats);
  return router;
}
