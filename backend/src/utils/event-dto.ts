import type { Event } from '@prisma/client';

export function toEventDto(e: Event, now = new Date()) {
  return {
    id: e.id,
    eventCode: e.eventCode,
    name: e.name,
    description: e.description,
    venue: e.venue,
    category: e.category,
    imageUrl: e.imageUrl,
    eventDateTime: e.eventDateTime,
    ticketPrice: e.ticketPrice.toFixed(2),
    totalSeats: e.totalSeats,
    availableSeats: e.availableSeats,
    bookedSeats: e.totalSeats - e.availableSeats,
    isSoldOut: e.availableSeats === 0,
    hasStarted: e.eventDateTime.getTime() <= now.getTime(),
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
  };
}
export type EventDto = ReturnType<typeof toEventDto>;
