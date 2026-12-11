import { Prisma } from '@prisma/client';
import { prisma } from '../config/database';
import { AppError } from '../utils/app-error';

const money = (d: Prisma.Decimal | null | undefined) => (d ?? new Prisma.Decimal(0)).toFixed(2);

export const statsService = {
  async forEvent(eventId: string) {
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) throw AppError.notFound('Event not found');

    const grouped = await prisma.booking.groupBy({
      by: ['status'],
      where: { eventId },
      _count: { _all: true },
      _sum: { tickets: true, totalPrice: true },
    });
    const confirmed = grouped.find((g) => g.status === 'CONFIRMED');
    const cancelled = grouped.find((g) => g.status === 'CANCELLED');
    const bookedSeats = event.totalSeats - event.availableSeats;

    return {
      eventId,
      totalSeats: event.totalSeats,
      availableSeats: event.availableSeats,
      bookedSeats,
      confirmedBookings: confirmed?._count._all ?? 0,
      cancelledBookings: cancelled?._count._all ?? 0,
      ticketsSold: confirmed?._sum.tickets ?? 0,
      revenue: money(confirmed?._sum.totalPrice),
      occupancyPercent: Math.round((bookedSeats / event.totalSeats) * 100),
    };
  },

  async overview() {
    const now = new Date();
    const [events, upcomingEvents, users, confirmed, cancelledBookings, top, recent] =
      await Promise.all([
        prisma.event.count(),
        prisma.event.count({ where: { eventDateTime: { gt: now } } }),
        prisma.user.count(),
        prisma.booking.aggregate({
          where: { status: 'CONFIRMED' },
          _count: { _all: true },
          _sum: { tickets: true, totalPrice: true },
        }),
        prisma.booking.count({ where: { status: 'CANCELLED' } }),
        prisma.booking.groupBy({
          by: ['eventId'],
          where: { status: 'CONFIRMED' },
          _sum: { tickets: true, totalPrice: true },
          orderBy: { _sum: { totalPrice: 'desc' } },
          take: 5,
        }),
        prisma.booking.findMany({
          orderBy: { bookingDate: 'desc' },
          take: 5,
          include: { user: { select: { fullName: true } }, event: { select: { name: true } } },
        }),
      ]);

    const names = await prisma.event.findMany({
      where: { id: { in: top.map((t) => t.eventId) } },
      select: { id: true, name: true },
    });
    const nameOf = new Map(names.map((n) => [n.id, n.name]));

    return {
      totals: {
        events,
        upcomingEvents,
        users,
        confirmedBookings: confirmed._count._all,
        cancelledBookings,
        ticketsSold: confirmed._sum.tickets ?? 0,
        revenue: money(confirmed._sum.totalPrice),
      },
      topEvents: top.map((t) => ({
        eventId: t.eventId,
        name: nameOf.get(t.eventId) ?? 'Unknown event',
        ticketsSold: t._sum.tickets ?? 0,
        revenue: money(t._sum.totalPrice),
      })),
      recentBookings: recent.map((b) => ({
        id: b.id,
        bookingReference: b.bookingReference,
        userName: b.user.fullName,
        eventName: b.event.name,
        tickets: b.tickets,
        totalPrice: money(b.totalPrice),
        status: b.status,
        bookingDate: b.bookingDate,
      })),
    };
  },
};
