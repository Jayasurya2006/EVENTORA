import type { Request, Response } from 'express';
import { bookingService } from '../services/booking.service';
import { sendSuccess } from '../utils/api-response';
import { valid } from '../middleware/validate';
import type { BookTicketsInput, MyBookingsQuery } from '../validators/booking.validator';

const idOf = (req: Request) => valid<{ id: string }>(req, 'params').id;

export const bookingController = {
  async book(req: Request, res: Response) {
    const { tickets } = valid<BookTicketsInput>(req, 'body');
    const booking = await bookingService.book(req.user!.id, idOf(req), tickets);
    sendSuccess(res, { booking }, 201);
  },
  async cancel(req: Request, res: Response) {
    sendSuccess(res, { booking: await bookingService.cancel(req.user!.id, idOf(req)) });
  },
  async mine(req: Request, res: Response) {
    const { bookings, pagination } = await bookingService.listMine(
      req.user!.id,
      valid<MyBookingsQuery>(req, 'query'),
    );
    sendSuccess(res, { bookings }, 200, { pagination });
  },
  async getOne(req: Request, res: Response) {
    sendSuccess(res, {
      booking: await bookingService.getOne(req.user!.id, req.user!.role, idOf(req)),
    });
  },
};
