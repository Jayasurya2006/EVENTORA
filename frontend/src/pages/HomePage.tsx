import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useEvents } from '../hooks/useEvents';
import { ProgrammeRow, ProgrammeSkeleton } from '../components/events/ProgrammeRow';
import { EventPoster } from '../components/events/EventPoster';
import { PassportTicket } from '../components/bookings/PassportTicket';
import { ErrorState } from '../components/common/States';
import { buttonClasses } from '../components/common/Button';
import { categoryTheme } from '../components/events/EventArt';
import { CATEGORIES } from '../types/event.types';
import { getErrorMessage } from '../services/api';
import type { Booking } from '../types/booking.types';

const SAMPLE: Booking = {
  id: 'sample',
  bookingReference: 'EVT-7K3M9Q2XPA',
  eventId: 'sample',
  tickets: 2,
  unitPriceAtBooking: '899.00',
  totalPrice: '1798.00',
  bookingDate: new Date().toISOString(),
  status: 'CONFIRMED',
  cancelledAt: null,
  canCancel: true,
  event: {
    id: 'sample',
    eventCode: 'SAMPLE',
    name: 'Midnight Jazz at Blue Hall',
    venue: 'Blue Hall, Bengaluru',
    category: 'Music',
    imageUrl: null,
    eventDateTime: new Date(Date.now() + 14 * 86_400_000).toISOString(),
  },
};

export function HomePage() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const { data, isPending, isError, error, refetch } = useEvents({ pageSize: 9 });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/events?q=${encodeURIComponent(q.trim())}` : '/events');
  };
  const programme = data?.events.slice(0, 5) ?? [];
  const featured = data?.events.slice(5, 9) ?? [];

  return (
    <>
      <section className="container-page grid gap-12 pb-16 pt-12 md:pt-20 lg:grid-cols-[7fr_5fr] lg:gap-16">
        <div className="rise">
          <h1 className="text-[length:var(--text-display)] font-bold leading-[0.98] tracking-[-0.045em]">
            What’s on, and how many seats are left.
          </h1>
          <p
            className="rise mt-6 max-w-[48ch] text-lg text-dim sm:text-xl"
            style={{ animationDelay: '90ms' }}
          >
            Concerts, talks, food festivals and more, with live availability. Pick a night, book in
            a few taps, and keep every ticket in one place.
          </p>

          <form
            onSubmit={submit}
            role="search"
            className="rise mt-9 flex max-w-xl flex-col gap-3 sm:flex-row"
            style={{ animationDelay: '180ms' }}
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-mute"
                aria-hidden
              />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search events or venues"
                placeholder="Search by event or venue"
                className="h-13 w-full rounded-sm border border-line bg-surface pl-12 pr-4 text-fg placeholder:text-mute hover:border-mute focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
            <button className={buttonClasses('primary', 'lg')} type="submit">
              Find events
            </button>
          </form>

          <ul
            className="rise mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-dim"
            style={{ animationDelay: '260ms' }}
          >
            {CATEGORIES.slice(0, 5).map((c) => (
              <li key={c}>
                <Link
                  className="underline decoration-line underline-offset-4 hover:text-fg hover:decoration-accent"
                  to={`/events?category=${c}`}
                >
                  {c}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <aside
          className="rise lg:pt-4"
          style={{ animationDelay: '200ms' }}
          aria-labelledby="coming-up"
        >
          <div className="flex items-baseline justify-between border-b-2 border-fg pb-3">
            <h2 id="coming-up" className="text-xl font-semibold">
              Coming up
            </h2>
            <Link
              to="/events"
              className="text-sm text-dim underline underline-offset-4 hover:text-fg"
            >
              See all
            </Link>
          </div>
          {isError ? (
            <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
          ) : isPending ? (
            <ProgrammeSkeleton />
          ) : programme.length === 0 ? (
            <p className="py-10 text-dim">No upcoming events yet. Check back soon.</p>
          ) : (
            <ul>
              {programme.map((e) => (
                <ProgrammeRow key={e.id} event={e} />
              ))}
            </ul>
          )}
        </aside>
      </section>

      {featured.length > 0 && (
        <section className="container-page py-12" aria-labelledby="featured">
          <h2 id="featured" className="text-[length:var(--text-title)] font-bold">
            Worth planning for
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4">
            {featured.map((e) => (
              <li key={e.id}>
                <EventPoster event={e} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="container-page py-12" aria-labelledby="browse">
        <h2 id="browse" className="text-[length:var(--text-title)] font-bold">
          Browse by kind of night
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
          {CATEGORIES.map((c) => (
            <li key={c} className="bg-bg">
              <Link
                to={`/events?category=${c}`}
                className="group flex h-full items-center gap-3 p-4 transition-colors hover:bg-surface sm:p-5"
              >
                <span
                  className="size-9 shrink-0 rounded-xs"
                  style={{ background: categoryTheme(c).field }}
                  aria-hidden
                />
                <span className="font-medium group-hover:text-accent">{c}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page py-16" aria-labelledby="passport">
        <div className="grid items-center gap-10 lg:grid-cols-[4fr_7fr] lg:gap-16">
          <div>
            <h2 id="passport" className="text-[length:var(--text-title)] font-bold">
              Your ticket, kept in one place
            </h2>
            <p className="mt-5 max-w-[46ch] text-lg text-dim">
              Every confirmed booking becomes an Event Passport with a reference you can read out
              and a QR code for the door. You can print it, and you can cancel from the same page
              until the event begins.
            </p>
            <p className="mt-4 text-sm text-mute">The ticket on the right is a sample.</p>
          </div>
          <div aria-label="Sample Event Passport">
            <PassportTicket booking={SAMPLE} holderName="Asha Rao" />
          </div>
        </div>
      </section>
    </>
  );
}
