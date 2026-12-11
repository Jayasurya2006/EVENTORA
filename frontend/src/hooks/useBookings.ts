import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { bookingService } from '../services/booking.service';
import { eventKeys } from './useEvents';

export const bookingKeys = {
  mine: ['bookings', 'mine'] as const,
  detail: (id: string) => ['bookings', 'detail', id] as const,
};

export function useMyBookings(enabled = true) {
  return useQuery({ queryKey: bookingKeys.mine, queryFn: bookingService.mine, enabled });
}

export function useBooking(id: string | undefined) {
  return useQuery({
    queryKey: bookingKeys.detail(id ?? ''),
    queryFn: () => bookingService.get(id as string),
    enabled: Boolean(id),
  });
}

export function useBookTickets(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tickets: number) => bookingService.book(eventId, tickets),
    // Seats changed on the server, so refresh events and the user's bookings.
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: eventKeys.all });
      void qc.invalidateQueries({ queryKey: bookingKeys.mine });
    },
  });
}

export function useCancelBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => bookingService.cancel(id),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: bookingKeys.mine });
      void qc.invalidateQueries({ queryKey: ['bookings', 'detail'] });
      void qc.invalidateQueries({ queryKey: eventKeys.all });
    },
  });
}
