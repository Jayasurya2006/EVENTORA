import type { Booking, Event } from '@prisma/client';

export type BookingWithEvent = Booking & { event: Event };

export function toBookingDto(b: BookingWithEvent, now = new Date()) {
  return {
    id: b.id,
    bookingReference: b.bookingReference,
    eventId: b.eventId,
    tickets: b.tickets,
    unitPriceAtBooking: b.unitPriceAtBooking.toFixed(2),
    totalPrice: b.totalPrice.toFixed(2),
    bookingDate: b.bookingDate,
    status: b.status,
    cancelledAt: b.cancelledAt,
    canCancel: b.status === 'CONFIRMED' && b.event.eventDateTime.getTime() > now.getTime(),
    event: {
      id: b.event.id,
      eventCode: b.event.eventCode,
      name: b.event.name,
      venue: b.event.venue,
      category: b.event.category,
      imageUrl: b.event.imageUrl,
      eventDateTime: b.event.eventDateTime,
    },
  };
}
export type BookingDto = ReturnType<typeof toBookingDto>;
