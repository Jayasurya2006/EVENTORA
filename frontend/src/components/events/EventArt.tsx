import { useState } from 'react';
import type { EventItem } from '../../types/event.types';

/** Deterministic PRNG so every event always gets the same artwork. */
function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NAVY = '#0A1020';
const BONE = '#EFEADF';

interface Theme {
  field: string;
  a: string;
  b: string;
  c: string;
}
const THEMES: Record<string, Theme> = {
  music: { field: '#FF6B5E', a: NAVY, b: BONE, c: '#FFB020' },
  technology: { field: '#46D9B0', a: NAVY, b: BONE, c: '#FFB020' },
  food: { field: '#FFB020', a: '#FF6B5E', b: NAVY, c: BONE },
  art: { field: BONE, a: '#FF6B5E', b: '#FFB020', c: NAVY },
  sports: { field: '#6FB7FF', a: NAVY, b: BONE, c: '#FFB020' },
  comedy: { field: '#FF9E7A', a: NAVY, b: BONE, c: '#FFE08A' },
  theatre: { field: '#8E2432', a: '#FFB020', b: NAVY, c: BONE },
  wellness: { field: '#A8C7B0', a: BONE, b: '#2F5D50', c: '#FFB020' },
};

export function categoryTheme(category: string): Theme {
  return THEMES[category.toLowerCase()] ?? THEMES.art!;
}

function Motif({ category, seed, t }: { category: string; seed: string; t: Theme }) {
  const r = rng(seed);
  switch (category.toLowerCase()) {
    case 'music':
      return (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <circle
              key={i}
              cx={200}
              cy={520}
              r={90 + i * 55}
              fill="none"
              stroke={i % 2 ? t.b : t.a}
              strokeWidth={14 - i * 1.5}
            />
          ))}
          {Array.from({ length: 16 }, (_, i) => {
            const h = 30 + r() * 150;
            return (
              <rect key={i} x={20 + i * 23.5} y={110 - h / 2} width={11} height={h} fill={t.a} />
            );
          })}
        </>
      );
    case 'technology':
      return (
        <>
          {Array.from({ length: 9 }, (_, y) =>
            Array.from({ length: 7 }, (_, x) => (
              <circle
                key={`${x}-${y}`}
                cx={40 + x * 53}
                cy={40 + y * 53}
                r={3.2}
                fill={t.a}
                opacity={0.55}
              />
            )),
          )}
          {Array.from({ length: 5 }, (_, i) => {
            const x = 1 + Math.floor(r() * 5);
            const y = 1 + Math.floor(r() * 7);
            return (
              <rect
                key={i}
                x={40 + x * 53 - 26}
                y={40 + y * 53 - 26}
                width={106}
                height={53}
                fill={i % 2 ? t.b : t.a}
              />
            );
          })}
          <path
            d={`M40 ${300 + r() * 100} H200 V120 H360`}
            stroke={t.c}
            strokeWidth={10}
            fill="none"
          />
        </>
      );
    case 'food':
      return (
        <>
          <circle cx={150} cy={190} r={130} fill={t.b} />
          <circle cx={150} cy={190} r={92} fill={t.field} />
          <circle cx={150} cy={190} r={60} fill={t.a} />
          <circle cx={290} cy={360} r={110} fill={t.a} />
          <circle cx={290} cy={360} r={72} fill={t.c} />
          <circle cx={290} cy={360} r={34} fill={t.b} />
        </>
      );
    case 'sports':
      return (
        <>
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              d={`M${-60 + i * 80} 520 L${160 + i * 80} -20`}
              stroke={i % 2 ? t.b : t.a}
              strokeWidth={28}
            />
          ))}
          <circle cx={290} cy={150} r={62} fill={t.c} stroke={t.a} strokeWidth={8} />
        </>
      );
    case 'comedy':
      return (
        <>
          <ellipse cx={200} cy={190} rx={150} ry={130} fill={t.b} />
          <circle cx={150} cy={160} r={16} fill={t.a} />
          <circle cx={250} cy={160} r={16} fill={t.a} />
          <path
            d="M120 220 Q200 310 280 220"
            stroke={t.a}
            strokeWidth={14}
            fill="none"
            strokeLinecap="round"
          />
          <ellipse cx={290} cy={400} rx={90} ry={60} fill={t.a} />
        </>
      );
    case 'theatre':
      return (
        <>
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={i * 40} y={0} width={20} height={520} fill={t.b} opacity={0.55} />
          ))}
          <path d="M200 -10 L320 420 H80 Z" fill={t.a} opacity={0.9} />
          <ellipse cx={200} cy={430} rx={120} ry={22} fill={t.c} opacity={0.9} />
        </>
      );
    case 'wellness':
      return (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle
              key={i}
              cx={200}
              cy={230}
              r={40 + i * 36}
              fill="none"
              stroke={i % 2 ? t.a : t.b}
              strokeWidth={i % 2 ? 3 : 12}
              opacity={0.9}
            />
          ))}
          <circle cx={200} cy={230} r={24} fill={t.c} />
        </>
      );
    default: {
      const shapes = Array.from({ length: 7 }, (_, i) => {
        const x = r() * 300;
        const y = r() * 420;
        const s = 70 + r() * 120;
        const fill = [t.a, t.b, t.c][i % 3];
        return i % 2 ? (
          <rect key={i} x={x} y={y} width={s} height={s} fill={fill} />
        ) : (
          <circle key={i} cx={x + s / 2} cy={y + s / 2} r={s / 2} fill={fill} />
        );
      });
      return <>{shapes}</>;
    }
  }
}

export function EventArt({
  event,
  className = '',
}: {
  event: Pick<EventItem, 'eventCode' | 'category'>;
  className?: string;
}) {
  const t = categoryTheme(event.category);
  return (
    <svg
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="400" height="500" fill={t.field} />
      <Motif category={event.category} seed={event.eventCode} t={t} />
    </svg>
  );
}

/** Uses the uploaded image when present (and loadable), otherwise the generated artwork. */
export function EventCover({
  event,
  className = '',
}: {
  event: Pick<EventItem, 'eventCode' | 'category' | 'imageUrl' | 'name'>;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (event.imageUrl && !failed) {
    return (
      <img
        src={event.imageUrl}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
        className={`object-cover ${className}`}
      />
    );
  }
  return <EventArt event={event} className={className} />;
}
