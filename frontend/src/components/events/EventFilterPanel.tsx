import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CATEGORIES, type EventFilters } from '../../types/event.types';
import { SelectField, TextField } from '../common/Field';
import { Button } from '../common/Button';

interface Props {
  filters: EventFilters;
  onChange: (patch: Partial<EventFilters>) => void;
  onReset: () => void;
}

function useDebounced(value: string, apply: (v: string) => void, external: string, delay = 350) {
  const [local, setLocal] = useState(value);
  // Keep the box in sync when filters are reset or changed from the URL.
  useEffect(() => {
    setLocal(external);
  }, [external]);
  useEffect(() => {
    if (local === external) return;
    const t = setTimeout(() => apply(local), delay);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [local]);
  return [local, setLocal] as const;
}

export function EventFilterPanel({ filters, onChange, onReset }: Props) {
  const [q, setQ] = useDebounced(filters.q ?? '', (v) => onChange({ q: v }), filters.q ?? '');
  const [min, setMin] = useDebounced(
    filters.minPrice ?? '',
    (v) => onChange({ minPrice: v }),
    filters.minPrice ?? '',
  );
  const [max, setMax] = useDebounced(
    filters.maxPrice ?? '',
    (v) => onChange({ maxPrice: v }),
    filters.maxPrice ?? '',
  );
  const active = Boolean(
    filters.q || filters.category || filters.date || filters.minPrice || filters.maxPrice,
  );
  const sortValue = `${filters.sortBy ?? 'eventDateTime'}:${filters.order ?? 'asc'}`;

  return (
    <form
      role="search"
      aria-label="Filter events"
      className="space-y-6"
      onSubmit={(e) => e.preventDefault()}
    >
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-[2.4rem] size-4 text-mute"
          aria-hidden
        />
        <TextField
          label="Search events or venues"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Try “jazz” or “Chennai”"
          className="pl-10"
        />
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Category</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const on = filters.category?.toLowerCase() === c.toLowerCase();
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => onChange({ category: on ? '' : c })}
                className={`h-9 rounded-sm border px-3 text-sm transition-colors ${on ? 'border-accent bg-accent text-accent-fg font-semibold' : 'border-line text-dim hover:border-mute hover:text-fg'}`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </fieldset>

      <TextField
        label="On this date"
        type="date"
        value={filters.date ?? ''}
        onChange={(e) => onChange({ date: e.target.value })}
      />

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Ticket price (₹)</legend>
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="Min"
            type="number"
            min={0}
            inputMode="numeric"
            value={min}
            onChange={(e) => setMin(e.target.value)}
            placeholder="0"
          />
          <TextField
            label="Max"
            type="number"
            min={0}
            inputMode="numeric"
            value={max}
            onChange={(e) => setMax(e.target.value)}
            placeholder="Any"
          />
        </div>
      </fieldset>

      <SelectField
        label="Sort by"
        value={sortValue}
        onChange={(e) => {
          const [sortBy, order] = e.target.value.split(':') as [
            EventFilters['sortBy'],
            EventFilters['order'],
          ];
          onChange({ sortBy, order });
        }}
      >
        <option value="eventDateTime:asc">Soonest first</option>
        <option value="eventDateTime:desc">Latest first</option>
        <option value="ticketPrice:asc">Price: low to high</option>
        <option value="ticketPrice:desc">Price: high to low</option>
        <option value="name:asc">Name: A to Z</option>
      </SelectField>

      {active && (
        <Button
          variant="ghost"
          size="sm"
          icon={<X className="size-4" aria-hidden />}
          onClick={onReset}
        >
          Clear all filters
        </Button>
      )}
    </form>
  );
}
