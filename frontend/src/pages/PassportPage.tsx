import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Printer, SearchX } from 'lucide-react';
import { useBooking } from '../hooks/useBookings';
import { useAuth } from '../hooks/useAuth';
import { PassportTicket } from '../components/bookings/PassportTicket';
import { CancelBookingDialog } from '../components/bookings/CancelBookingDialog';
import { Button, buttonClasses } from '../components/common/Button';
import { EmptyState, ErrorState, Skeleton } from '../components/common/States';
import { getErrorMessage } from '../services/api';

export function PassportPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: booking, isPending, isError, error, refetch } = useBooking(id);
  const [confirming, setConfirming] = useState(false);

  if (isPending) {
    return (
      <div className="container-page max-w-4xl py-12" aria-busy>
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }
  if (isError) {
    const missing =
      axios.isAxiosError(error) && [400, 403, 404].includes(error.response?.status ?? 0);
    return (
      <div className="container-page">
        {missing ? (
          <EmptyState
            icon={<SearchX className="size-6" aria-hidden />}
            title="Ticket not found"
            message="This ticket does not exist or belongs to another account."
            action={
              <Link to="/bookings" className={buttonClasses('primary')}>
                Go to My tickets
              </Link>
            }
          />
        ) : (
          <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
        )}
      </div>
    );
  }

  return (
    <div className="container-page max-w-4xl py-10 md:py-14">
      <Link
        to="/bookings"
        className="no-print inline-flex items-center gap-2 text-sm text-dim hover:text-fg"
      >
        <ArrowLeft className="size-4" aria-hidden /> My tickets
      </Link>
      <h1 className="no-print mt-4 text-[length:var(--text-title)] font-bold">
        Your Event Passport
      </h1>
      <div className="mt-8">
        <PassportTicket booking={booking} holderName={user?.fullName} />
      </div>
      <div className="no-print mt-6 flex flex-wrap gap-3">
        <Button
          variant="secondary"
          icon={<Printer className="size-4" aria-hidden />}
          onClick={() => window.print()}
        >
          Print ticket
        </Button>
        {booking.canCancel && (
          <Button
            variant="ghost"
            className="text-danger! hover:text-danger!"
            onClick={() => setConfirming(true)}
          >
            Cancel booking
          </Button>
        )}
      </div>
      <CancelBookingDialog
        booking={confirming ? booking : null}
        onClose={() => setConfirming(false)}
      />
    </div>
  );
}
