import type { ReactNode } from 'react';
import { EventArt } from '../events/EventArt';
import { Wordmark } from './Wordmark';

const TILES = [
  { eventCode: 'AUTH-1', category: 'Music' },
  { eventCode: 'AUTH-2', category: 'Food' },
  { eventCode: 'AUTH-3', category: 'Theatre' },
];

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100dvh-4rem)] lg:grid-cols-[1fr_1.05fr]">
      <div className="relative hidden overflow-hidden lg:block" aria-hidden>
        <div className="absolute inset-0 grid grid-cols-3">
          {TILES.map((t) => (
            <EventArt key={t.eventCode} event={t} className="size-full" />
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-bg p-10">
          <Wordmark />
          <p className="mt-4 max-w-sm font-display text-2xl font-semibold leading-snug tracking-tight">
            See what’s on. Book in a few taps. Keep every ticket in one place.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-dim">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
