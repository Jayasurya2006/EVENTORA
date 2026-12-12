import { Link } from 'react-router-dom';
import type { Booking } from '../../types/booking.types';
import { EventCover } from '../events/EventArt';
import { StatusBadge } from '../common/StatusBadge';
import { Button, buttonClasses } from '../common/Button';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateTime } from '../../utils/formatDate';

export function BookingRow({
  booking,
  onCancel,
}: {
  booking: Booking;
  onCancel: (b: Booking) => void;
}) {
  return (
    <li className="grid gap-4 border-b border-line py-6 sm:grid-cols-[6rem_1fr_auto]">
      <div className="hidden size-24 overflow-hidden rounded-xs sm:block" aria-hidden>
        <EventCover event={booking.event} className="size-full" />
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-lg font-semibold">{booking.event.name}</h3>
          <StatusBadge status={booking.status} />
        </div>
        <p className="mt-1 text-dim">
          {formatDateTime(booking.event.eventDateTime)} at {booking.event.venue}
        </p>
        <p className="mt-2 text-sm text-mute">
          <span className="font-mono tracking-wide text-dim">{booking.bookingReference}</span>
          {'  '}
          {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'},{' '}
          {formatCurrency(booking.totalPrice)} total
        </p>
      </div>
      <div className="flex items-start gap-2 sm:flex-col sm:items-stretch">
        <Link to={`/bookings/${booking.id}`} className={buttonClasses('secondary', 'sm')}>
          View ticket
        </Link>
        {booking.canCancel && (
          <Button
            variant="ghost"
            size="sm"
            className="text-danger! hover:text-danger!"
            onClick={() => onCancel(booking)}
          >
            Cancel booking
          </Button>
        )}
      </div>
    </li>
  );
}
