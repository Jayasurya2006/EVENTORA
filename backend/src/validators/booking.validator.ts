import { z } from 'zod';

export const MAX_TICKETS_PER_BOOKING = 100;

export const bookTicketsSchema = z.object({
  params: z.object({ id: z.uuid('Invalid id') }),
  body: z.object({
    tickets: z
      .number('Tickets must be a number')
      .int('Tickets must be a whole number')
      .min(1, 'Book at least 1 ticket')
      .max(
        MAX_TICKETS_PER_BOOKING,
        `You can book at most ${MAX_TICKETS_PER_BOOKING} tickets at once`,
      ),
  }),
});

export const bookingIdSchema = z.object({ params: z.object({ id: z.uuid('Invalid id') }) });

export const myBookingsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
    status: z.enum(['CONFIRMED', 'CANCELLED']).optional(),
  }),
});

export type BookTicketsInput = z.infer<typeof bookTicketsSchema>['body'];
export type MyBookingsQuery = z.infer<typeof myBookingsSchema>['query'];
