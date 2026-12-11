import type { EventItem } from '../types/event.types';

export type Availability = 'SOLD_OUT' | 'ENDED' | 'LIVE' | 'UPCOMING';

/** Single source of truth for how an event's booking state is shown. */
export function getAvailability(
  e: Pick<EventItem, 'isSoldOut' | 'hasStarted' | 'availableSeats' | 'totalSeats'>,
): Availability {
  if (e.hasStarted) return 'ENDED';
  if (e.isSoldOut) return 'SOLD_OUT';
  if (e.availableSeats <= Math.max(10, Math.ceil(e.totalSeats * 0.1))) return 'LIVE';
  return 'UPCOMING';
}

export const canBook = (e: Pick<EventItem, 'isSoldOut' | 'hasStarted'>) =>
  !e.isSoldOut && !e.hasStarted;
