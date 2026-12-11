import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import type { EventItem } from '../../types/event.types';
import { EventCover } from './EventArt';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDay, formatMonthShort, formatTime } from '../../utils/formatDate';
import { getAvailability } from '../../utils/availability';
import { StatusBadge } from '../common/StatusBadge';
import { toMinorUnits } from '../../utils/money';

export function DateBlock({ iso, className = '' }: { iso: string; className?: string }) {
  return (
    <div
      className={`bg-[#EFEADF] px-2.5 py-1.5 text-center leading-none text-[#0A1020] ${className}`}
      aria-hidden
    >
      <div className="font-display text-2xl font-bold tabular-nums">{formatDay(iso)}</div>
      <div className="mt-0.5 text-xs font-semibold">{formatMonthShort(iso)}</div>
    </div>
  );
}

export function EventPoster({ event }: { event: EventItem }) {
  const state = getAvailability(event);
  const dim = state === 'SOLD_OUT' || state === 'ENDED';
  return (
    <article className="group relative">
      <Link
        to={`/events/${event.id}`}
        className="block focus-visible:outline-offset-4"
        aria-label={`${event.name}, ${event.venue}`}
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-xs bg-raised">
          <EventCover
            event={event}
            className={`size-full transition-transform duration-500 ease-out group-hover:scale-[1.035] ${dim ? 'grayscale-[0.7] opacity-80' : ''}`}
          />
          <DateBlock iso={event.eventDateTime} className="absolute left-3 top-3" />
          {(state === 'SOLD_OUT' || state === 'ENDED' || state === 'LIVE') && (
            <div className="absolute bottom-3 left-3 bg-bg/90 px-1.5 py-1 backdrop-blur-sm">
              <StatusBadge status={state} />
            </div>
          )}
        </div>
        <div className="pt-3.5">
          <p className="text-sm text-mute">
            {event.category} · {formatTime(event.eventDateTime)}
          </p>
          <h3 className="mt-1 text-lg font-semibold leading-snug transition-colors group-hover:text-accent">
            {event.name}
          </h3>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-dim">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{event.venue}</span>
          </p>
          <p className="mt-2 font-display text-base font-semibold">
            {toMinorUnits(event.ticketPrice) === 0 ? (
              'Free'
            ) : (
              <>From {formatCurrency(event.ticketPrice)}</>
            )}
          </p>
        </div>
      </Link>
    </article>
  );
}

export function EventPosterSkeleton() {
  return (
    <div aria-hidden>
      <div className="skeleton aspect-[4/5]" />
      <div className="skeleton mt-4 h-3 w-1/3" />
      <div className="skeleton mt-3 h-5 w-4/5" />
      <div className="skeleton mt-3 h-3 w-1/2" />
    </div>
  );
}
