import type { EventItem } from '../src/types/event.types';
import type { Booking } from '../src/types/booking.types';
import type { User } from '../src/types/auth.types';

const inDays = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString();

export function makeEvent(o: Partial<EventItem> = {}): EventItem {
  const totalSeats = o.totalSeats ?? 100;
  const availableSeats = o.availableSeats ?? totalSeats;
  return {
    id: 'evt-1',
    eventCode: 'EVT-1',
    name: 'Midnight Jazz',
    description: 'Live jazz under the stars',
    venue: 'Blue Hall, Bengaluru',
    category: 'Music',
    imageUrl: null,
    eventDateTime: inDays(10),
    ticketPrice: '1500.00',
    totalSeats,
    availableSeats,
    bookedSeats: totalSeats - availableSeats,
    isSoldOut: availableSeats === 0,
    hasStarted: false,
    createdAt: inDays(-1),
    updatedAt: inDays(-1),
    ...o,
  };
}

export function makeBooking(o: Partial<Booking> = {}): Booking {
  return {
    id: 'bk-1',
    bookingReference: 'EVT-ABCDEFGH12',
    eventId: 'evt-1',
    tickets: 2,
    unitPriceAtBooking: '1500.00',
    totalPrice: '3000.00',
    bookingDate: inDays(-1),
    status: 'CONFIRMED',
    cancelledAt: null,
    canCancel: true,
    event: {
      id: 'evt-1',
      eventCode: 'EVT-1',
      name: 'Midnight Jazz',
      venue: 'Blue Hall, Bengaluru',
      category: 'Music',
      imageUrl: null,
      eventDateTime: inDays(10),
    },
    ...o,
  };
}

export const makeUser = (o: Partial<User> = {}): User => ({
  id: 'u-1',
  fullName: 'Asha Rao',
  email: 'asha@example.com',
  role: 'USER',
  createdAt: inDays(-30),
  ...o,
});

export const pagination = (totalItems: number, extra = {}) => ({
  page: 1,
  pageSize: 12,
  totalItems,
  totalPages: Math.max(1, Math.ceil(totalItems / 12)),
  hasNextPage: false,
  hasPreviousPage: false,
  ...extra,
});
