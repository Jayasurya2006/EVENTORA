import { Prisma } from '@prisma/client';
import { prisma } from './db';

let counter = 0;
export const inDays = (d: number) => new Date(Date.now() + d * 24 * 3600 * 1000);

export async function createEventRow(overrides: Partial<Prisma.EventUncheckedCreateInput> = {}) {
  counter += 1;
  const totalSeats = overrides.totalSeats ?? 100;
  return prisma.event.create({
    data: {
      eventCode: `EVT-${counter}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase(),
      name: `Event ${counter}`,
      description: 'A great event',
      venue: 'Main Hall',
      category: 'Music',
      eventDateTime: inDays(10),
      ticketPrice: new Prisma.Decimal('25.00'),
      totalSeats,
      availableSeats: totalSeats,
      ...overrides,
    },
  });
}

export const validEventBody = (overrides: Record<string, unknown> = {}) => ({
  eventCode: 'JAZZ-2027',
  name: 'Midnight Jazz',
  description: 'Live jazz under the stars',
  venue: 'Blue Hall',
  category: 'Music',
  eventDateTime: inDays(30).toISOString(),
  ticketPrice: 49.5,
  totalSeats: 200,
  ...overrides,
});
