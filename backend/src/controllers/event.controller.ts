import type { Request, Response } from 'express';
import { eventService } from '../services/event.service';
import { sendSuccess } from '../utils/api-response';
import { valid } from '../middleware/validate';
import type {
  AddSeatsInput,
  CreateEventInput,
  ListEventsQuery,
  UpdateEventInput,
} from '../validators/event.validator';

const idOf = (req: Request) => valid<{ id: string }>(req, 'params').id;

export const eventController = {
  async create(req: Request, res: Response) {
    const event = await eventService.create(valid<CreateEventInput>(req, 'body'));
    sendSuccess(res, { event }, 201);
  },
  async list(req: Request, res: Response) {
    const { events, pagination } = await eventService.list(
      valid<ListEventsQuery>(req, 'query'),
      req.user?.role === 'ADMIN',
    );
    sendSuccess(res, { events }, 200, { pagination });
  },
  async get(req: Request, res: Response) {
    sendSuccess(res, { event: await eventService.get(idOf(req)) });
  },
  async update(req: Request, res: Response) {
    const event = await eventService.update(idOf(req), valid<UpdateEventInput>(req, 'body'));
    sendSuccess(res, { event });
  },
  async remove(req: Request, res: Response) {
    await eventService.remove(idOf(req));
    res.status(204).end();
  },
  async addSeats(req: Request, res: Response) {
    const event = await eventService.addSeats(idOf(req), valid<AddSeatsInput>(req, 'body'));
    sendSuccess(res, { event });
  },
};
