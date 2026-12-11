import type { Pagination } from './event.types';

export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface Booking {
  id: string;
  bookingReference: string;
  eventId: string;
  tickets: number;
  unitPriceAtBooking: string;
  totalPrice: string;
  bookingDate: string;
  status: BookingStatus;
  cancelledAt: string | null;
  canCancel: boolean;
  event: {
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    imageUrl: string | null;
    eventDateTime: string;
  };
}

export interface BookingListResult {
  bookings: Booking[];
  pagination: Pagination;
}
