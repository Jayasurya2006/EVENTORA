import type { Prisma } from '@prisma/client';
import { prisma } from '../config/database';

export const bookingRepository = {
  findByIdWithEvent: (id: string) =>
    prisma.booking.findUnique({ where: { id }, include: { event: true } }),

  async findPageForUser(where: Prisma.BookingWhereInput, skip: number, take: number) {
    const [items, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: { event: true },
        orderBy: [{ bookingDate: 'desc' }, { id: 'desc' }],
        skip,
        take,
      }),
      prisma.booking.count({ where }),
    ]);
    return { items, total };
  },
};
