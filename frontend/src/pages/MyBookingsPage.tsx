import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import { useMyBookings } from '../hooks/useBookings';
import { BookingRow } from '../components/bookings/BookingRow';
import { CancelBookingDialog } from '../components/bookings/CancelBookingDialog';
import { EmptyState, ErrorState, Skeleton } from '../components/common/States';
import { buttonClasses } from '../components/common/Button';
import { getErrorMessage } from '../services/api';
import type { Booking } from '../types/booking.types';

type Tab = 'upcoming' | 'past';

export function MyBookingsPage() {
  const { data, isPending, isError, error, refetch } = useMyBookings();
  const [tab, setTab] = useState<Tab>('upcoming');
  const [toCancel, setToCancel] = useState<Booking | null>(null);

  const now = Date.now();
  const upcoming = (data?.bookings ?? []).filter(
    (b) => b.status === 'CONFIRMED' && new Date(b.event.eventDateTime).getTime() > now,
  );
  const past = (data?.bookings ?? []).filter((b) => !upcoming.includes(b));
  const shown = tab === 'upcoming' ? upcoming : past;

  const tabBtn = (t: Tab, label: string, count: number) => (
    <button
      role="tab"
      id={`tab-${t}`}
      aria-selected={tab === t}
      aria-controls="bookings-panel"
      onClick={() => setTab(t)}
      className={`relative -mb-px border-b-2 px-1 pb-3 pr-6 text-[0.95rem] font-medium ${tab === t ? 'border-accent text-fg' : 'border-transparent text-dim hover:text-fg'}`}
    >
      {label} <span className="text-mute">({count})</span>
    </button>
  );

  return (
    <div className="container-page max-w-4xl py-10 md:py-14">
      <h1 className="text-[length:var(--text-title)] font-bold">My tickets</h1>
      <p className="mt-2 text-dim">Every booking you have made, with its ticket.</p>

      <div role="tablist" aria-label="Booking groups" className="mt-8 flex border-b border-line">
        {tabBtn('upcoming', 'Upcoming', upcoming.length)}
        {tabBtn('past', 'Past and cancelled', past.length)}
      </div>

      <div id="bookings-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {isError ? (
          <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
        ) : isPending ? (
          <div className="space-y-6 py-8" aria-busy>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : shown.length === 0 ? (
          <EmptyState
            icon={<Ticket className="size-6" aria-hidden />}
            title={tab === 'upcoming' ? 'No upcoming tickets' : 'Nothing here yet'}
            message={
              tab === 'upcoming'
                ? 'When you book an event, its ticket will appear here.'
                : 'Past and cancelled bookings will be listed here.'
            }
            action={
              tab === 'upcoming' ? (
                <Link to="/events" className={buttonClasses('primary')}>
                  Find an event
                </Link>
              ) : undefined
            }
          />
        ) : (
          <ul>
            {shown.map((b) => (
              <BookingRow key={b.id} booking={b} onCancel={setToCancel} />
            ))}
          </ul>
        )}
      </div>

      <CancelBookingDialog booking={toCancel} onClose={() => setToCancel(null)} />
    </div>
  );
}
