import { Link } from 'react-router-dom';
import type { EventItem } from '../../types/event.types';
import { EventCover } from './EventArt';
import { formatDay, formatMonthShort, formatTime, formatWeekday } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';
import { getAvailability } from '../../utils/availability';
import { toMinorUnits } from '../../utils/money';

/** A line of the "programme": big date numeral, title, place, price. Reads like a printed schedule. */
export function ProgrammeRow({ event }: { event: EventItem }) {
  const state = getAvailability(event);
  const seatsText =
    state === 'SOLD_OUT'
      ? 'Sold out'
      : state === 'ENDED'
        ? 'Started'
        : `${event.availableSeats} seats left`;
  return (
    <li className="border-b border-line">
      <Link
        to={`/events/${event.id}`}
        className="group grid grid-cols-[4.2rem_1fr_auto] items-center gap-x-4 py-4 transition-colors hover:bg-surface sm:grid-cols-[5.5rem_1fr_auto_4rem] sm:gap-x-6 sm:px-3 sm:-mx-3"
      >
        <div className="text-center leading-none" aria-hidden>
          <div className="font-display text-4xl font-bold tabular-nums sm:text-5xl">
            {formatDay(event.eventDateTime)}
          </div>
          <div className="mt-1 text-xs text-mute">{formatMonthShort(event.eventDateTime)}</div>
        </div>
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-base font-semibold group-hover:text-accent sm:text-lg">
            {event.name}
          </h3>
          <p className="truncate text-sm text-dim">
            {formatWeekday(event.eventDateTime)}, {formatTime(event.eventDateTime)} at {event.venue}
          </p>
        </div>
        <div className="text-right text-sm">
          <p className="font-display font-semibold">
            {toMinorUnits(event.ticketPrice) === 0 ? 'Free' : formatCurrency(event.ticketPrice)}
          </p>
          <p
            className={
              state === 'LIVE' ? 'text-accent' : state === 'UPCOMING' ? 'text-mute' : 'text-danger'
            }
          >
            {seatsText}
          </p>
        </div>
        <div className="hidden size-16 overflow-hidden rounded-xs sm:block" aria-hidden>
          <EventCover event={event} className="size-full" />
        </div>
      </Link>
    </li>
  );
}

export function ProgrammeSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <ul aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <li
          key={i}
          className="grid grid-cols-[4.2rem_1fr_5rem] items-center gap-4 border-b border-line py-4 sm:grid-cols-[5.5rem_1fr_6rem]"
        >
          <div className="skeleton mx-auto h-10 w-12" />
          <div>
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton mt-2 h-3 w-1/2" />
          </div>
          <div className="skeleton h-8 w-full" />
        </li>
      ))}
    </ul>
  );
}
