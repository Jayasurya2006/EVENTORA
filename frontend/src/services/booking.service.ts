import { api } from './api';
import type { Booking, BookingListResult } from '../types/booking.types';

export const bookingService = {
  async book(eventId: string, tickets: number): Promise<Booking> {
    return (await api.post(`/events/${eventId}/book`, { tickets })).data.data.booking;
  },
  async mine(): Promise<BookingListResult> {
    const res = await api.get('/bookings/me', { params: { pageSize: 50 } });
    return { bookings: res.data.data.bookings, pagination: res.data.meta.pagination };
  },
  async get(id: string): Promise<Booking> {
    return (await api.get(`/bookings/${id}`)).data.data.booking;
  },
  async cancel(id: string): Promise<Booking> {
    return (await api.post(`/bookings/${id}/cancel`)).data.data.booking;
  },
};
