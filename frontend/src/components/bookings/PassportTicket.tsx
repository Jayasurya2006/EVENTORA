import { QRCodeSVG } from 'qrcode.react';
import type { Booking } from '../../types/booking.types';
import { StatusBadge } from '../common/StatusBadge';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDateTime, formatLongDate, formatTime } from '../../utils/formatDate';

/**
 * The "Event Passport": a ticket stub built from real booking data.
 * The QR code encodes the booking reference, which is what door staff would look up.
 */
export function PassportTicket({
  booking,
  holderName,
}: {
  booking: Booking;
  holderName?: string | undefined;
}) {
  const cancelled = booking.status === 'CANCELLED';
  const facts: [string, string][] = [
    ['Date', formatLongDate(booking.event.eventDateTime)],
    ['Doors and start', formatTime(booking.event.eventDateTime)],
    ['Venue', booking.event.venue],
    ['Admits', `${booking.tickets} ${booking.tickets === 1 ? 'person' : 'people'}`],
    ...(holderName ? ([['Booked by', holderName]] as [string, string][]) : []),
    ['Total paid', formatCurrency(booking.totalPrice)],
  ];

  return (
    <article className="passport overflow-hidden" aria-label={`Ticket for ${booking.event.name}`}>
      <div className="relative p-6 sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-mute">{booking.event.category}</p>
          <StatusBadge status={booking.status} />
        </div>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">{booking.event.name}</h2>
        <dl className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm text-mute">{k}</dt>
              <dd className="mt-0.5 font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-xs text-mute">Booked on {formatDateTime(booking.bookingDate)}</p>
        {cancelled && (
          <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="-rotate-12 border-4 border-danger/70 px-5 py-2 font-display text-4xl font-bold text-danger/70">
              CANCELLED
            </span>
          </div>
        )}
      </div>

      <div className="passport-stub flex flex-col items-center justify-center gap-4 p-6">
        {cancelled ? (
          <p className="max-w-40 text-center text-sm text-dim">
            This ticket is no longer valid. Seats were released.
          </p>
        ) : (
          <>
            <div className="bg-white p-3">
              <QRCodeSVG
                value={booking.bookingReference}
                size={132}
                level="M"
                bgColor="#ffffff"
                fgColor="#0a1020"
                title={`QR code for booking ${booking.bookingReference}`}
              />
            </div>
            <p className="text-center text-sm text-dim">Show this code at the entrance</p>
          </>
        )}
        <div className="text-center">
          <p className="text-xs text-mute">Booking reference</p>
          <p className="mt-0.5 font-mono text-base font-semibold tracking-wider">
            {booking.bookingReference}
          </p>
        </div>
      </div>
    </article>
  );
}
