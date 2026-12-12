import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import type { EventItem } from '../../types/event.types';
import { useAuth } from '../../hooks/useAuth';
import { useBookTickets } from '../../hooks/useBookings';
import { getErrorMessage } from '../../services/api';
import { QuantityStepper } from '../common/QuantityStepper';
import { Button, buttonClasses } from '../common/Button';
import { formatMinorUnits, multiplyPrice, toMinorUnits } from '../../utils/money';
import { canBook } from '../../utils/availability';

const MAX_PER_BOOKING = 10;

export function BookingPanel({ event }: { event: EventItem }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const book = useBookTickets(event.id);
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const bookable = canBook(event);
  const max = Math.max(1, Math.min(MAX_PER_BOOKING, event.availableSeats));

  // If other people book while this page is open, never leave the stepper above what is left.
  useEffect(() => {
    setTickets((t) => Math.min(t, max));
  }, [max]);

  const total = formatMinorUnits(multiplyPrice(event.ticketPrice, tickets));
  const free = toMinorUnits(event.ticketPrice) === 0;

  async function submit() {
    setError(null);
    try {
      const booking = await book.mutateAsync(tickets);
      toast.success('Booking confirmed. Your ticket is ready.');
      navigate(`/bookings/${booking.id}`);
    } catch (e) {
      const message = getErrorMessage(e);
      setError(message);
      toast.error(message);
    }
  }

  const reason = event.hasStarted
    ? 'Booking is closed because this event has started.'
    : event.isSoldOut
      ? 'This event is sold out.'
      : null;

  return (
    <section
      id="book"
      aria-labelledby="book-heading"
      className="border border-line bg-surface p-5 sm:p-6"
    >
      <h2 id="book-heading" className="text-xl font-semibold">
        Choose your tickets
      </h2>
      <dl className="mt-4 flex items-baseline justify-between border-b border-line pb-4">
        <dt className="text-dim">Price per ticket</dt>
        <dd className="font-display text-xl font-semibold">
          {free ? 'Free' : formatMinorUnits(toMinorUnits(event.ticketPrice))}
        </dd>
      </dl>

      {reason ? (
        <p role="status" className="mt-5 text-dim">
          {reason}
        </p>
      ) : (
        <>
          <div className="mt-5 flex items-center justify-between gap-4">
            <span id="qty-label" className="text-dim">
              How many tickets?
            </span>
            <QuantityStepper
              value={tickets}
              max={max}
              onChange={setTickets}
              disabled={book.isPending}
            />
          </div>
          {event.availableSeats < MAX_PER_BOOKING && (
            <p className="mt-2 text-right text-xs text-accent">Only {event.availableSeats} left</p>
          )}
          <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
            <span className="text-dim">Total</span>
            <span
              className="font-display text-3xl font-bold tabular-nums"
              data-testid="booking-total"
            >
              {free ? 'Free' : total}
            </span>
          </div>
        </>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mt-5">
        {!bookable ? (
          <Button size="lg" className="w-full" disabled>
            {event.hasStarted ? 'Booking closed' : 'Sold out'}
          </Button>
        ) : user ? (
          <Button size="lg" className="w-full" loading={book.isPending} onClick={submit}>
            {book.isPending ? 'Booking' : `Book ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'}`}
          </Button>
        ) : (
          <Link
            to="/login"
            state={{ from: location.pathname }}
            className={buttonClasses('primary', 'lg', 'w-full')}
          >
            Sign in to book
          </Link>
        )}
      </div>
    </section>
  );
}
