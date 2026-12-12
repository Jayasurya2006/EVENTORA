import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, SearchX } from 'lucide-react';
import { useEvents } from '../hooks/useEvents';
import type { EventFilters } from '../types/event.types';
import { EventFilterPanel } from '../components/events/EventFilterPanel';
import { EventPoster, EventPosterSkeleton } from '../components/events/EventPoster';
import { Pagination } from '../components/common/Pagination';
import { EmptyState, ErrorState } from '../components/common/States';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { getErrorMessage } from '../services/api';

const SORTS = ['eventDateTime', 'ticketPrice', 'name'] as const;

function readFilters(p: URLSearchParams): EventFilters {
  const sortBy = p.get('sortBy') as EventFilters['sortBy'];
  const order = p.get('order');
  return {
    q: p.get('q') ?? '',
    category: p.get('category') ?? '',
    date: p.get('date') ?? '',
    minPrice: p.get('minPrice') ?? '',
    maxPrice: p.get('maxPrice') ?? '',
    sortBy: sortBy && SORTS.includes(sortBy) ? sortBy : 'eventDateTime',
    order: order === 'desc' ? 'desc' : 'asc',
    page: Math.max(1, Number(p.get('page')) || 1),
    pageSize: 12,
  };
}

export function EventsPage() {
  const [params, setParams] = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);
  const filters = readFilters(params);
  const { data, isPending, isError, error, refetch, isFetching, isPlaceholderData } =
    useEvents(filters);

  // The URL is the source of truth, so filtered views are shareable and survive refresh.
  // react-router's functional setSearchParams is NOT queued like setState, and the debounced
  // inputs call this later from older renders, so always build from the latest params via a ref.
  const latest = useRef(params);
  latest.current = params;
  const update = (patch: Partial<EventFilters>) => {
    const next = new URLSearchParams(latest.current);
    for (const [k, v] of Object.entries(patch)) {
      if (
        v === undefined ||
        v === '' ||
        (k === 'order' && v === 'asc') ||
        (k === 'sortBy' && v === 'eventDateTime')
      )
        next.delete(k);
      else next.set(k, String(v));
    }
    if (!('page' in patch)) next.delete('page');
    latest.current = next; // consecutive updates before the next render still see each other
    setParams(next, { replace: true });
  };
  const reset = () => {
    latest.current = new URLSearchParams();
    setParams({}, { replace: true });
  };

  const panel = <EventFilterPanel filters={filters} onChange={update} onReset={reset} />;
  const total = data?.pagination.totalItems ?? 0;

  return (
    <div className="container-page py-10 md:py-14">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[length:var(--text-title)] font-bold">Upcoming events</h1>
          <p className="mt-2 text-dim" aria-live="polite">
            {isPending
              ? 'Loading events'
              : total === 0
                ? 'No events match your filters'
                : `${total.toLocaleString('en-IN')} ${total === 1 ? 'event' : 'events'} on the programme`}
          </p>
        </div>
        <Button
          variant="secondary"
          className="lg:hidden"
          icon={<SlidersHorizontal className="size-4" aria-hidden />}
          onClick={() => setSheetOpen(true)}
        >
          Filters
        </Button>
      </header>

      <div className="grid gap-10 lg:grid-cols-[17rem_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24">{panel}</div>
        </aside>

        <section aria-label="Events" aria-busy={isFetching}>
          {isError ? (
            <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
          ) : isPending ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-9 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <EventPosterSkeleton key={i} />
              ))}
            </div>
          ) : data.events.length === 0 ? (
            <EmptyState
              icon={<SearchX className="size-6" aria-hidden />}
              title="Nothing matches those filters"
              message="Try a different date or price range, or clear the filters to see everything that is coming up."
              action={
                <Button variant="secondary" onClick={reset}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <>
              <ul
                className={`grid grid-cols-2 gap-x-4 gap-y-9 transition-opacity xl:grid-cols-3 ${isPlaceholderData ? 'opacity-60' : ''}`}
              >
                {data.events.map((e) => (
                  <li key={e.id}>
                    <EventPoster event={e} />
                  </li>
                ))}
              </ul>
              <Pagination pagination={data.pagination} onPage={(page) => update({ page })} />
            </>
          )}
        </section>
      </div>

      <Modal
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filter events"
        variant="sheet"
      >
        {panel}
        <Button className="mt-6 w-full" onClick={() => setSheetOpen(false)}>
          Show {total} {total === 1 ? 'event' : 'events'}
        </Button>
      </Modal>
    </div>
  );
}
