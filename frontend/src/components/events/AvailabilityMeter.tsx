import type { EventItem } from '../../types/event.types';
import { getAvailability } from '../../utils/availability';

export function AvailabilityMeter({ event }: { event: EventItem }) {
  const state = getAvailability(event);
  const pctLeft = Math.round((event.availableSeats / event.totalSeats) * 100);
  const color =
    state === 'SOLD_OUT' || state === 'ENDED'
      ? 'bg-danger'
      : state === 'LIVE'
        ? 'bg-accent'
        : 'bg-success';
  const text =
    state === 'ENDED'
      ? 'This event has started'
      : state === 'SOLD_OUT'
        ? 'Sold out'
        : `${event.availableSeats.toLocaleString('en-IN')} of ${event.totalSeats.toLocaleString('en-IN')} seats left`;
  return (
    <div>
      <div className="h-1.5 w-full overflow-hidden rounded-xs bg-raised" role="presentation">
        <div
          className={`h-full ${color}`}
          style={{ width: `${state === 'ENDED' ? 0 : pctLeft}%` }}
        />
      </div>
      <p className="mt-2 text-sm text-dim">{text}</p>
    </div>
  );
}
