import { Prisma } from '@prisma/client';
import {
  eventRepository,
  isPrismaError,
  isForeignKeyConstraintError,
} from '../repositories/event.repository';
import { AppError } from '../utils/app-error';
import { buildPagination } from '../utils/api-response';
import { toEventDto } from '../utils/event-dto';
import type {
  AddSeatsInput,
  CreateEventInput,
  ListEventsQuery,
  UpdateEventInput,
} from '../validators/event.validator';

const dup = () => AppError.conflict('An event with this event code already exists');

async function getOrThrow(id: string) {
  const event = await eventRepository.findById(id);

  if (!event) {
    throw AppError.notFound('Event not found');
  }

  return event;
}

export const eventService = {
  async create(input: CreateEventInput) {
    try {
      const event = await eventRepository.create({
        eventCode: input.eventCode,
        name: input.name,
        description: input.description,
        venue: input.venue,
        category: input.category,
        imageUrl: input.imageUrl ?? null,
        eventDateTime: input.eventDateTime,
        ticketPrice: new Prisma.Decimal(input.ticketPrice),
        totalSeats: input.totalSeats,
        availableSeats: input.availableSeats ?? input.totalSeats,
      });

      return toEventDto(event);
    } catch (err) {
      if (isPrismaError(err, 'P2002')) {
        throw dup();
      }

      throw err;
    }
  },

  async list(query: ListEventsQuery, isAdmin: boolean) {
    const now = new Date();
    const and: Prisma.EventWhereInput[] = [];

    if (!(query.includePast && isAdmin)) {
      and.push({ eventDateTime: { gt: now } });
    }

    if (query.date) {
      const start = new Date(`${query.date}T00:00:00.000Z`);
      const end = new Date(start.getTime() + 24 * 3600 * 1000);
      and.push({ eventDateTime: { gte: start, lt: end } });
    }

    if (query.category) {
      and.push({ category: { equals: query.category, mode: 'insensitive' } });
    }

    if (query.minPrice !== undefined) {
      and.push({ ticketPrice: { gte: new Prisma.Decimal(query.minPrice) } });
    }

    if (query.maxPrice !== undefined) {
      and.push({ ticketPrice: { lte: new Prisma.Decimal(query.maxPrice) } });
    }

    if (query.q) {
      and.push({
        OR: [
          { name: { contains: query.q, mode: 'insensitive' } },
          { venue: { contains: query.q, mode: 'insensitive' } },
        ],
      });
    }

    const { items, total } = await eventRepository.findPage(
      { AND: and },
      [{ [query.sortBy]: query.order }, { id: 'asc' }],
      (query.page - 1) * query.pageSize,
      query.pageSize,
    );

    return {
      events: items.map((event) => toEventDto(event, now)),
      pagination: buildPagination(query.page, query.pageSize, total),
    };
  },

  async get(id: string) {
    return toEventDto(await getOrThrow(id));
  },

  async update(id: string, input: UpdateEventInput) {
    const { totalSeats, ticketPrice, imageUrl, ...rest } = input;
    const data: Prisma.EventUpdateManyMutationInput = { ...rest };

    if (ticketPrice !== undefined) {
      data.ticketPrice = new Prisma.Decimal(ticketPrice);
    }

    if (imageUrl !== undefined) {
      data.imageUrl = imageUrl;
    }

    const where: Prisma.EventWhereInput = { id };

    if (totalSeats !== undefined) {
      const existing = await getOrThrow(id);
      const delta = totalSeats - existing.totalSeats;

      data.totalSeats = { increment: delta };
      data.availableSeats = { increment: delta };

      if (delta < 0) {
        where.availableSeats = { gte: -delta };
      }
    }

    let count: number;

    try {
      count = await eventRepository.updateWhere(where, data);
    } catch (err) {
      if (isPrismaError(err, 'P2002')) {
        throw dup();
      }

      throw err;
    }

    if (count === 0) {
      const current = await getOrThrow(id);
      const booked = current.totalSeats - current.availableSeats;

      throw AppError.conflict(
        `Total seats cannot be lower than the ${booked} seats already booked`,
      );
    }

    return toEventDto(await getOrThrow(id));
  },

  async remove(id: string) {
    try {
      await eventRepository.delete(id);
    } catch (err) {
      if (isPrismaError(err, 'P2025')) {
        throw AppError.notFound('Event not found');
      }

      if (isPrismaError(err, 'P2003') || isForeignKeyConstraintError(err)) {
        throw AppError.conflict(
          'This event has booking history and cannot be deleted. Booking records are kept for audit purposes.',
        );
      }

      throw err;
    }
  },

  async addSeats(id: string, { seats }: AddSeatsInput) {
    const count = await eventRepository.updateWhere(
      { id, eventDateTime: { gt: new Date() } },
      {
        totalSeats: { increment: seats },
        availableSeats: { increment: seats },
      },
    );

    if (count === 0) {
      await getOrThrow(id);

      throw new AppError(
        409,
        'EVENT_STARTED',
        'Seats cannot be added to an event that has started',
      );
    }

    return toEventDto(await getOrThrow(id));
  },
};
