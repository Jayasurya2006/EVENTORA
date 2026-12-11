import { Prisma, type Role } from '@prisma/client';
import { prisma } from '../config/database';
import { bookingRepository } from '../repositories/booking.repository';
import { isPrismaError } from '../repositories/event.repository';
import { AppError } from '../utils/app-error';
import { buildPagination } from '../utils/api-response';
import { generateBookingReference } from '../utils/booking-reference';
import { toBookingDto } from '../utils/booking-dto';
import type { MyBookingsQuery } from '../validators/booking.validator';

const MAX_REFERENCE_ATTEMPTS = 3;

export const bookingService = {
  /**
   * CONCURRENCY STRATEGY
   * Step 1 is ONE guarded UPDATE:  available = available - n  WHERE id = ? AND available >= n AND start > now.
   * PostgreSQL takes a row-level write lock for it. A competing booking for the same event waits for
   * this transaction to finish, then re-checks the WHERE clause against the new row (READ COMMITTED).
   * So two requests can never both "see" the same last seat - there is no read-then-write gap.
   * A CHECK constraint (available >= 0) is the final safety net. Everything happens in one
   * transaction, so a failure after the seats were taken rolls them back automatically.
   */
  async book(userId: string, eventId: string, tickets: number) {
    for (let attempt = 1; attempt <= MAX_REFERENCE_ATTEMPTS; attempt++) {
      try {
        const booking = await prisma.$transaction(async (tx) => {
          const now = new Date();
          const claimed = await tx.event.updateMany({
            where: { id: eventId, availableSeats: { gte: tickets }, eventDateTime: { gt: now } },
            data: { availableSeats: { decrement: tickets } },
          });

          if (claimed.count === 0) {
            // Nothing was changed; work out why so the client gets a meaningful answer.
            const event = await tx.event.findUnique({ where: { id: eventId } });
            if (!event) throw AppError.notFound('Event not found');
            if (event.eventDateTime.getTime() <= now.getTime()) {
              throw new AppError(409, 'EVENT_STARTED', 'This event has already started');
            }
            throw AppError.conflict(
              event.availableSeats === 0
                ? 'This event is sold out'
                : `Only ${event.availableSeats} seat(s) remaining`,
              'INSUFFICIENT_SEATS',
            );
          }

          // We now hold the row lock, so this price cannot change before we commit.
          const event = await tx.event.findUniqueOrThrow({ where: { id: eventId } });
          return tx.booking.create({
            data: {
              bookingReference: generateBookingReference(),
              userId,
              eventId,
              tickets,
              unitPriceAtBooking: event.ticketPrice, // price snapshot
              totalPrice: event.ticketPrice.mul(tickets), // Decimal arithmetic, never floats
            },
            include: { event: true },
          });
        });
        return toBookingDto(booking);
      } catch (err) {
        const target = (err as Prisma.PrismaClientKnownRequestError).meta?.target;
        const refCollision =
          isPrismaError(err, 'P2002') && JSON.stringify(target ?? '').includes('bookingReference');
        if (!refCollision || attempt === MAX_REFERENCE_ATTEMPTS) throw err;
      }
    }
    throw new AppError(500, 'INTERNAL_ERROR', 'Could not generate a booking reference');
  },

  /**
   * Cancellation is a state transition CONFIRMED -> CANCELLED done with a guarded UPDATE.
   * Only one concurrent request can win that transition, and only the winner restores seats,
   * so seats are restored exactly once even if the user double-clicks or retries.
   */
  async cancel(userId: string, bookingId: string) {
    const updated = await prisma.$transaction(async (tx) => {
      const now = new Date();
      const existing = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: true },
      });
      if (!existing) throw AppError.notFound('Booking not found');
      if (existing.userId !== userId)
        throw AppError.forbidden('You can only cancel your own bookings');

      const transitioned = await tx.booking.updateMany({
        where: {
          id: bookingId,
          userId,
          status: 'CONFIRMED',
          event: { eventDateTime: { gt: now } },
        },
        data: { status: 'CANCELLED', cancelledAt: now },
      });

      if (transitioned.count === 0) {
        const current = await tx.booking.findUniqueOrThrow({
          where: { id: bookingId },
          include: { event: true },
        });
        if (current.status === 'CANCELLED') {
          throw AppError.conflict('This booking has already been cancelled', 'ALREADY_CANCELLED');
        }
        throw new AppError(
          409,
          'EVENT_STARTED',
          'Bookings cannot be cancelled after the event has started',
        );
      }

      await tx.event.update({
        where: { id: existing.eventId },
        data: { availableSeats: { increment: existing.tickets } },
      });
      return tx.booking.findUniqueOrThrow({ where: { id: bookingId }, include: { event: true } });
    });
    return toBookingDto(updated);
  },

  async listMine(userId: string, query: MyBookingsQuery) {
    const where: Prisma.BookingWhereInput = {
      userId,
      ...(query.status ? { status: query.status } : {}),
    };
    const { items, total } = await bookingRepository.findPageForUser(
      where,
      (query.page - 1) * query.pageSize,
      query.pageSize,
    );
    const now = new Date();
    return {
      bookings: items.map((b) => toBookingDto(b, now)),
      pagination: buildPagination(query.page, query.pageSize, total),
    };
  },

  async getOne(userId: string, role: Role, bookingId: string) {
    const booking = await bookingRepository.findByIdWithEvent(bookingId);
    if (!booking) throw AppError.notFound('Booking not found');
    if (booking.userId !== userId && role !== 'ADMIN') throw AppError.forbidden();
    return toBookingDto(booking);
  },
};
