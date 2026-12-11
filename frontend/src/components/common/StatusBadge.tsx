const styles: Record<string, string> = {
  CONFIRMED: 'border-success/50 text-success',
  CANCELLED: 'border-danger/50 text-danger',
  SOLD_OUT: 'border-danger/50 text-danger',
  ENDED: 'border-line text-mute',
  LIVE: 'border-accent/60 text-accent',
  UPCOMING: 'border-success/50 text-success',
};
const labels: Record<string, string> = {
  CONFIRMED: 'Confirmed',
  CANCELLED: 'Cancelled',
  SOLD_OUT: 'Sold out',
  ENDED: 'Event started',
  UPCOMING: 'Upcoming',
  LIVE: 'Few seats left',
};

export function StatusBadge({ status }: { status: keyof typeof styles }) {
  return (
    <span
      className={`inline-flex items-center rounded-xs border px-2 py-0.5 text-xs font-medium ${styles[status] ?? ''}`}
    >
      {labels[status] ?? status}
    </span>
  );
}
