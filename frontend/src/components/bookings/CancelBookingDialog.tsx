import { toast } from 'sonner';
import type { Booking } from '../../types/booking.types';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { useCancelBooking } from '../../hooks/useBookings';
import { getErrorMessage } from '../../services/api';

export function CancelBookingDialog({
  booking,
  onClose,
}: {
  booking: Booking | null;
  onClose: () => void;
}) {
  const cancel = useCancelBooking();
  return (
    <ConfirmDialog
      open={Boolean(booking)}
      title="Cancel this booking?"
      message={
        booking
          ? `${booking.tickets} ${booking.tickets === 1 ? 'ticket' : 'tickets'} for ${booking.event.name} (${booking.bookingReference}) will be released and the ticket will stop working. This cannot be undone.`
          : ''
      }
      confirmLabel="Cancel booking"
      cancelLabel="Keep booking"
      destructive
      loading={cancel.isPending}
      onClose={onClose}
      onConfirm={async () => {
        if (!booking) return;
        try {
          await cancel.mutateAsync(booking.id);
          toast.success('Booking cancelled. Your seats were released.');
          onClose();
        } catch (e) {
          toast.error(getErrorMessage(e));
          onClose();
        }
      }}
    />
  );
}
