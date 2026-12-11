import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { TextField } from '../common/Field';
import type { EventItem } from '../../types/event.types';
import { useEventMutations } from '../../hooks/useEvents';
import { getErrorMessage } from '../../services/api';

export function AddSeatsModal({
  event,
  onClose,
}: {
  event: EventItem | null;
  onClose: () => void;
}) {
  const { addSeats } = useEventMutations();
  const [value, setValue] = useState('10');
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    setValue('10');
    setError(undefined);
  }, [event]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const seats = Number(value);
    if (!Number.isInteger(seats) || seats < 1)
      return setError('Enter a whole number of seats, 1 or more');
    try {
      await addSeats.mutateAsync({ id: event!.id, seats });
      toast.success(`${seats} seats added to ${event!.name}.`);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <Modal
      open={Boolean(event)}
      onClose={onClose}
      title="Add seats"
      description={
        event
          ? `${event.name} has ${event.availableSeats} of ${event.totalSeats} seats available.`
          : ''
      }
      size="sm"
      locked={addSeats.isPending}
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <TextField
          label="Seats to add"
          type="number"
          min={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          error={error}
          data-autofocus
        />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={addSeats.isPending}>
            Cancel
          </Button>
          <Button type="submit" loading={addSeats.isPending}>
            Add seats
          </Button>
        </div>
      </form>
    </Modal>
  );
}
