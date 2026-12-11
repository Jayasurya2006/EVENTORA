import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { SelectField, TextAreaField, TextField } from '../common/Field';
import { CATEGORIES, type EventInput, type EventItem } from '../../types/event.types';
import { useEventMutations } from '../../hooks/useEvents';
import { getErrorMessage } from '../../services/api';
import { toDateTimeLocal } from '../../utils/formatDate';

const schema = z.object({
  eventCode: z
    .string()
    .trim()
    .min(2, 'Event code is required')
    .regex(/^[A-Za-z0-9][A-Za-z0-9_-]+$/, 'Use letters, numbers, - or _'),
  name: z.string().trim().min(1, 'Event name is required').max(160),
  category: z.string().trim().min(1, 'Category is required'),
  venue: z.string().trim().min(1, 'Venue is required').max(160),
  eventDateTime: z.string().min(1, 'Choose a date and time'),
  ticketPrice: z
    .string()
    .trim()
    .regex(/^\d{1,8}(\.\d{1,2})?$/, 'Enter a price like 499 or 499.50'),
  totalSeats: z
    .number({ error: 'Enter a whole number of seats' })
    .int('Seats must be a whole number')
    .min(1, 'At least 1 seat')
    .max(100000),
  imageUrl: z.union([z.literal(''), z.url('Enter a full image address starting with https://')]),
  description: z.string().max(5000),
});
type FormValues = z.infer<typeof schema>;

const empty: FormValues = {
  eventCode: '',
  name: '',
  category: 'Music',
  venue: '',
  eventDateTime: '',
  ticketPrice: '',
  totalSeats: 100,
  imageUrl: '',
  description: '',
};

export function EventFormModal({
  open,
  event,
  onClose,
}: {
  open: boolean;
  event: EventItem | null;
  onClose: () => void;
}) {
  const editing = Boolean(event);
  const { create, update } = useEventMutations();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: empty });

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    reset(
      event
        ? {
            eventCode: event.eventCode,
            name: event.name,
            category: event.category,
            venue: event.venue,
            eventDateTime: toDateTimeLocal(event.eventDateTime),
            ticketPrice: event.ticketPrice,
            totalSeats: event.totalSeats,
            imageUrl: event.imageUrl ?? '',
            description: event.description,
          }
        : empty,
    );
  }, [open, event, reset]);

  const onSubmit = handleSubmit(async (v) => {
    setServerError(null);
    const when = new Date(v.eventDateTime);
    if (!editing && when.getTime() <= Date.now()) {
      setError('eventDateTime', { message: 'Event date must be in the future' });
      return;
    }
    const input: EventInput = {
      eventCode: v.eventCode,
      name: v.name,
      category: v.category,
      venue: v.venue,
      eventDateTime: when.toISOString(),
      ticketPrice: v.ticketPrice,
      totalSeats: v.totalSeats,
      description: v.description,
      imageUrl: v.imageUrl || null,
    };
    try {
      if (event) await update.mutateAsync({ id: event.id, input });
      else await create.mutateAsync(input);
      toast.success(editing ? 'Event updated.' : 'Event created.');
      onClose();
    } catch (e) {
      setServerError(getErrorMessage(e));
    }
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit event' : 'Create event'}
      description={
        editing
          ? `Editing ${event?.eventCode}`
          : 'Fill in the details. Seats start fully available.'
      }
      size="lg"
      locked={isSubmitting}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {serverError && (
          <p
            role="alert"
            className="border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger"
          >
            {serverError}
          </p>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Event name" error={errors.name?.message} {...register('name')} />
          <TextField
            label="Event code"
            hint="Unique, e.g. JAZZ-2027"
            error={errors.eventCode?.message}
            {...register('eventCode')}
          />
          <SelectField label="Category" error={errors.category?.message} {...register('category')}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
            {event && !CATEGORIES.includes(event.category as (typeof CATEGORIES)[number]) && (
              <option>{event.category}</option>
            )}
          </SelectField>
          <TextField label="Venue" error={errors.venue?.message} {...register('venue')} />
          <TextField
            label="Date and time"
            type="datetime-local"
            error={errors.eventDateTime?.message}
            {...register('eventDateTime')}
          />
          <TextField
            label="Ticket price (₹)"
            inputMode="decimal"
            error={errors.ticketPrice?.message}
            {...register('ticketPrice')}
          />
          <TextField
            label="Total seats"
            type="number"
            min={1}
            error={errors.totalSeats?.message}
            hint={editing ? 'Cannot go below seats already booked' : undefined}
            {...register('totalSeats', { valueAsNumber: true })}
          />
          <TextField
            label="Image address"
            optional
            hint="Leave empty to use generated artwork"
            error={errors.imageUrl?.message}
            {...register('imageUrl')}
          />
        </div>
        <TextAreaField
          label="Description"
          optional
          error={errors.description?.message}
          {...register('description')}
        />
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {editing ? 'Save changes' : 'Create event'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
