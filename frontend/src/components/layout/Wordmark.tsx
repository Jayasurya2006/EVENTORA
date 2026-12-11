import { Link } from 'react-router-dom';

export function TicketMark({ className = 'size-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M5 7h22v6a3 3 0 0 0 0 6v6H5v-6a3 3 0 0 0 0-6z" fill="var(--accent)" />
      <path
        d="M12 12h8M12 16h8M12 20h8"
        stroke="var(--accent-fg)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Wordmark({ to = '/', className = '' }: { to?: string; className?: string }) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-2.5 ${className}`}
      aria-label="EVENTORA home"
    >
      <TicketMark />
      <span className="font-display text-[1.15rem] font-bold tracking-[-0.04em]">EVENTORA</span>
    </Link>
  );
}
