import { z } from 'zod';

const MAX_SEATS = 100_000;

/** Money arrives as a number or numeric string and is validated as an exact decimal string. */
const moneyRule = z
  .union([z.number(), z.string()])
  .transform((v) => String(v).trim())
  .refine((v) => /^\d{1,8}(\.\d{1,2})?$/.test(v), {
    message: 'Ticket price must be a non-negative amount with at most 2 decimal places',
  });

const futureDate = z.iso
  .datetime({ offset: true, message: 'Enter a valid ISO date and time' })
  .transform((v) => new Date(v))
  .refine((d) => d.getTime() > Date.now(), { message: 'Event date must be in the future' });

const eventCode = z
  .string()
  .trim()
  .toUpperCase()
  .regex(
    /^[A-Z0-9][A-Z0-9_-]{1,39}$/,
    'Event code must be 2-40 characters: letters, digits, - or _',
  );

const imageUrl = z.url({ protocol: /^https?$/, message: 'Image must be an http(s) URL' }).max(500);

const base = {
  eventCode,
  name: z.string().trim().min(1, 'Event name is required').max(160),
  description: z.string().trim().max(5000).default(''),
  venue: z.string().trim().min(1, 'Venue is required').max(160),
  category: z.string().trim().min(1, 'Category is required').max(60),
  imageUrl: imageUrl.nullish(),
  eventDateTime: futureDate,
  ticketPrice: moneyRule,
  totalSeats: z.number().int('Seats must be a whole number').min(1).max(MAX_SEATS),
};

export const idParam = z.object({ params: z.object({ id: z.uuid('Invalid id') }) });

export const createEventSchema = z.object({
  body: z
    .object({
      ...base,
      availableSeats: z.number().int().min(0).max(MAX_SEATS).optional(),
    })
    .refine((b) => b.availableSeats === undefined || b.availableSeats <= b.totalSeats, {
      path: ['availableSeats'],
      message: 'Available seats cannot exceed total seats',
    }),
});

export const updateEventSchema = z.object({
  params: idParam.shape.params,
  body: z
    .object({
      eventCode: base.eventCode,
      name: base.name,
      description: base.description.unwrap(),
      venue: base.venue,
      category: base.category,
      imageUrl: base.imageUrl,
      eventDateTime: base.eventDateTime,
      ticketPrice: base.ticketPrice,
      totalSeats: base.totalSeats,
    })
    .partial()
    .refine((b) => Object.keys(b).length > 0, { message: 'Provide at least one field to update' }),
});

export const addSeatsSchema = z.object({
  params: idParam.shape.params,
  body: z.object({
    seats: z.number().int('Seats must be a whole number').min(1).max(MAX_SEATS),
  }),
});

const priceQuery = z.coerce.number().min(0).max(99_999_999);

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
  sortBy: z.enum(['eventDateTime', 'ticketPrice', 'name', 'createdAt']).default('eventDateTime'),
  order: z.enum(['asc', 'desc']).default('asc'),
  q: z.string().trim().min(1).max(100).optional(),
  category: z.string().trim().min(1).max(60).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
    .refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), 'Invalid date')
    .optional(),
  minPrice: priceQuery.optional(),
  maxPrice: priceQuery.optional(),
  includePast: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
});

const priceOrder = (q: { minPrice?: number; maxPrice?: number }) =>
  q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice;
const priceOrderIssue = {
  path: ['maxPrice'],
  message: 'maxPrice must be greater than or equal to minPrice',
};

export const listEventsSchema = z.object({ query: listQuery.refine(priceOrder, priceOrderIssue) });
export const searchEventsSchema = z.object({
  query: listQuery
    .extend({ q: z.string().trim().min(1, 'Search term is required').max(100) })
    .refine(priceOrder, priceOrderIssue),
});

export type CreateEventInput = z.infer<typeof createEventSchema>['body'];
export type UpdateEventInput = z.infer<typeof updateEventSchema>['body'];
export type ListEventsQuery = z.infer<typeof listEventsSchema>['query'];
export type AddSeatsInput = z.infer<typeof addSeatsSchema>['body'];
