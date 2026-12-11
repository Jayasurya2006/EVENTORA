import { Minus, Plus } from 'lucide-react';

interface Props {
  value: number;
  min?: number;
  max: number;
  onChange: (v: number) => void;
  disabled?: boolean;
  label?: string;
}

export function QuantityStepper({
  value,
  min = 1,
  max,
  onChange,
  disabled,
  label = 'Tickets',
}: Props) {
  const btn =
    'grid size-11 place-items-center border border-line bg-bg text-fg hover:bg-raised disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <div role="group" aria-label={label} className="inline-flex items-stretch">
      <button
        type="button"
        className={`${btn} rounded-l-sm`}
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= min}
        aria-label="Remove one ticket"
      >
        <Minus className="size-4" aria-hidden />
      </button>
      <output
        aria-live="polite"
        aria-label={`${value} ${label.toLowerCase()} selected`}
        className="grid min-w-14 place-items-center border-y border-line bg-bg px-3 font-display text-lg font-semibold tabular-nums"
      >
        {value}
      </output>
      <button
        type="button"
        className={`${btn} rounded-r-sm`}
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label="Add one ticket"
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
