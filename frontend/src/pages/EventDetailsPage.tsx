import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Clock, MapPin, SearchX } from 'lucide-react';
import axios from 'axios';
import { useEvent } from '../hooks/useEvents';
import { EventCover } from '../components/events/EventArt';
import { AvailabilityMeter } from '../components/events/AvailabilityMeter';
import { BookingPanel } from '../components/bookings/BookingPanel';
import { EmptyState, ErrorState } from '../components/common/States';
import { buttonClasses } from '../components/common/Button';
import { formatLongDate, formatTime } from '../utils/formatDate';
import { formatCurrency } from '../utils/formatCurrency';
import { getErrorMessage } from '../services/api';
import { canBook } from '../utils/availability';
import { toMinorUnits } from '../utils/money';

export function EventDetailsPage() {
  const { id } = useParams();
  const { data: event, isPending, isError, error, refetch } = useEvent(id);

  if (isPending) {
    return (
      <div className="container-page grid gap-10 py-10 lg:grid-cols-[5fr_6fr]" aria-busy>
        <div className="skeleton aspect-[4/5]" />
        <div className="space-y-5">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-12 w-4/5" />
          <div className="skeleton h-5 w-1/2" />
          <div className="skeleton h-40 w-full" />
        </div>
      </div>
    );
  }
  if (isError) {
    const notFound =
      axios.isAxiosError(error) &&
      (error.response?.status === 404 || error.response?.status === 400);
    return (
      <div className="container-page">
        {notFound ? (
          <EmptyState
            icon={<SearchX className="size-6" aria-hidden />}
            title="We could not find that event"
            message="It may have been removed or the link is incorrect."
            action={
              <Link to="/events" className={buttonClasses('primary')}>
                Browse events
              </Link>
            }
          />
        ) : (
          <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
        )}
      </div>
    );
  }

  const free = toMinorUnits(event.ticketPrice) === 0;
  return (
    <div className="container-page pb-40 pt-8 md:pb-16 md:pt-12">
      <Link to="/events" className="inline-flex items-center gap-2 text-sm text-dim hover:text-fg">
        <ArrowLeft className="size-4" aria-hidden /> All events
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[5fr_6fr] lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="aspect-[4/5] overflow-hidden rounded-xs bg-raised">
            <EventCover event={event} className="size-full" />
          </div>
        </div>

        <div>
          <p className="text-dim">{event.category}</p>
          <h1 className="mt-2 text-[length:var(--text-title)] font-bold">{event.name}</h1>

          <ul className="mt-7 space-y-3.5">
            <li className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
              <span>{formatLongDate(event.eventDateTime)}</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
              <span>{formatTime(event.eventDateTime)}</span>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
              <span>{event.venue}</span>
            </li>
          </ul>

          {event.description && (
            <p className="mt-8 max-w-[62ch] text-lg leading-relaxed text-dim">
              {event.description}
            </p>
          )}

          <div className="mt-8">
            <AvailabilityMeter event={event} />
          </div>

          <div className="mt-10">
            <BookingPanel event={event} />
          </div>
        </div>
      </div>

      {canBook(event) && (
        <div className="fixed inset-x-0 bottom-[calc(3.9rem+env(safe-area-inset-bottom))] z-30 flex items-center justify-between gap-4 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur-md md:hidden">
          <div>
            <p className="text-xs text-mute">From</p>
            <p className="font-display text-lg font-bold">
              {free ? 'Free' : formatCurrency(event.ticketPrice)}
            </p>
          </div>
          <a href="#book" className={buttonClasses('primary', 'md')}>
            Choose tickets
          </a>
        </div>
      )}
    </div>
  );
}
