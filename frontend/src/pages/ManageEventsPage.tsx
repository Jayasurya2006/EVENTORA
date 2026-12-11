import { useState } from 'react';
import { Pencil, Plus, Search, Trash2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useEventMutations, useEvents } from '../hooks/useEvents';
import type { EventItem } from '../types/event.types';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState, ErrorState, Skeleton } from '../components/common/States';
import { Pagination } from '../components/common/Pagination';
import { StatusBadge } from '../components/common/StatusBadge';
import { EventFormModal } from '../components/admin/EventFormModal';
import { AddSeatsModal } from '../components/admin/AddSeatsModal';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDateTime } from '../utils/formatDate';
import { getErrorMessage } from '../services/api';
import { getAvailability } from '../utils/availability';

export function ManageEventsPage() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch } = useEvents({
    includePast: true,
    q,
    page,
    pageSize: 10,
  });
  const { remove } = useEventMutations();
  const [editing, setEditing] = useState<EventItem | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [seatsFor, setSeatsFor] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState<EventItem | null>(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success(`${deleting.name} was deleted.`);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Events</h1>
          <p className="mt-1 text-dim">Create, edit and manage every event, including past ones.</p>
        </div>
        <Button icon={<Plus className="size-4" aria-hidden />} onClick={openCreate}>
          New event
        </Button>
      </header>

      <div className="relative mt-6 max-w-sm">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-mute"
          aria-hidden
        />
        <input
          type="search"
          aria-label="Search events by name or venue"
          placeholder="Search by name or venue"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          className="h-11 w-full rounded-sm border border-line bg-surface pl-10 pr-3 text-fg placeholder:text-mute focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
        />
      </div>

      <div className="mt-6 border border-line bg-surface">
        {isError ? (
          <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
        ) : isPending ? (
          <div className="space-y-3 p-5" aria-busy>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : data.events.length === 0 ? (
          <EmptyState
            title={q ? 'No events match your search' : 'No events yet'}
            message={
              q
                ? 'Try a different name or venue.'
                : 'Create your first event to start selling tickets.'
            }
            action={!q ? <Button onClick={openCreate}>Create event</Button> : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[56rem] text-left text-sm">
              <caption className="sr-only">All events</caption>
              <thead className="border-b border-line bg-raised text-fg-dim">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Event
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    When
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Price
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Seats
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.events.map((e) => {
                  const pct = Math.round((e.bookedSeats / e.totalSeats) * 100);
                  const state = getAvailability(e);
                  return (
                    <tr key={e.id} className="border-b border-line last:border-0 hover:bg-bg/60">
                      <td className="px-4 py-3">
                        <p className="font-medium">{e.name}</p>
                        <p className="text-xs text-mute">
                          {e.eventCode} · {e.venue}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-dim">{formatDateTime(e.eventDateTime)}</td>
                      <td className="px-4 py-3 tabular-nums">{formatCurrency(e.ticketPrice)}</td>
                      <td className="px-4 py-3">
                        <div className="h-1.5 w-28 overflow-hidden bg-raised">
                          <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
                        </div>
                        <p className="mt-1 text-xs text-mute tabular-nums">
                          {e.bookedSeats} booked of {e.totalSeats}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={state} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Edit ${e.name}`}
                            onClick={() => {
                              setEditing(e);
                              setFormOpen(true);
                            }}
                          >
                            <Pencil className="size-4" aria-hidden />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Add seats to ${e.name}`}
                            onClick={() => setSeatsFor(e)}
                            disabled={e.hasStarted}
                          >
                            <UserPlus className="size-4" aria-hidden />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Delete ${e.name}`}
                            className="text-danger hover:text-danger"
                            onClick={() => setDeleting(e)}
                          >
                            <Trash2 className="size-4" aria-hidden />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {data && <Pagination pagination={data.pagination} onPage={setPage} />}

      <EventFormModal open={formOpen} event={editing} onClose={() => setFormOpen(false)} />
      <AddSeatsModal event={seatsFor} onClose={() => setSeatsFor(null)} />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this event?"
        message={
          deleting
            ? `${deleting.name} (${deleting.eventCode}) will be permanently removed. Events that already have bookings cannot be deleted.`
            : ''
        }
        confirmLabel="Delete event"
        cancelLabel="Keep event"
        destructive
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
