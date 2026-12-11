const LOCALE = 'en-IN';

export const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString(LOCALE, { day: '2-digit' });
export const formatMonthShort = (iso: string) =>
  new Date(iso).toLocaleDateString(LOCALE, { month: 'short' });
export const formatWeekday = (iso: string) =>
  new Date(iso).toLocaleDateString(LOCALE, { weekday: 'short' });
export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString(LOCALE, { hour: 'numeric', minute: '2-digit', hour12: true });

export const formatLongDate = (iso: string) =>
  new Date(iso).toLocaleDateString(LOCALE, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

export const formatShortDate = (iso: string) =>
  new Date(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' });

export const formatDateTime = (iso: string) => `${formatShortDate(iso)}, ${formatTime(iso)}`;

/** Value for <input type="datetime-local"> in the user's local time. */
export function toDateTimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
