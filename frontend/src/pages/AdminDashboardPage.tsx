import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAdminOverview } from '../hooks/useEvents';
import { ErrorState, Skeleton } from '../components/common/States';
import { StatusBadge } from '../components/common/StatusBadge';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDateTime } from '../utils/formatDate';
import { getErrorMessage } from '../services/api';

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="border border-line bg-surface p-5">
      <p className="text-sm text-dim">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold tabular-nums">{value}</p>
      {note && <p className="mt-1 text-xs text-mute">{note}</p>}
    </div>
  );
}

export function AdminDashboardPage() {
  const { data, isPending, isError, error, refetch } = useAdminOverview();

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-3xl font-bold">Overview</h1>
      <p className="mt-1 text-dim">How tickets are selling right now.</p>

      {isError ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
      ) : isPending ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat
              label="Revenue"
              value={formatCurrency(data.totals.revenue)}
              note="From confirmed bookings"
            />
            <Stat
              label="Tickets sold"
              value={data.totals.ticketsSold.toLocaleString('en-IN')}
              note={`${data.totals.cancelledBookings} bookings cancelled`}
            />
            <Stat
              label="Upcoming events"
              value={String(data.totals.upcomingEvents)}
              note={`${data.totals.events} events in total`}
            />
            <Stat
              label="Members"
              value={data.totals.users.toLocaleString('en-IN')}
              note={`${data.totals.confirmedBookings} active bookings`}
            />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[3fr_2fr]">
            <section className="border border-line bg-surface p-5" aria-labelledby="top-events">
              <h2 id="top-events" className="text-lg font-semibold">
                Revenue by event
              </h2>
              {data.topEvents.length === 0 ? (
                <p className="py-12 text-center text-dim">
                  No bookings yet. Revenue appears here after the first sale.
                </p>
              ) : (
                <div
                  className="mt-4 h-72"
                  role="img"
                  aria-label={`Bar chart of revenue for the top ${data.topEvents.length} events`}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.topEvents.map((t) => ({
                        name: t.name.length > 16 ? `${t.name.slice(0, 15)}…` : t.name,
                        revenue: Number(t.revenue),
                      }))}
                      margin={{ left: 0, right: 8, top: 8 }}
                    >
                      <CartesianGrid vertical={false} stroke="#d5dbe4" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 12, fill: '#3f4d63' }}
                        tickLine={false}
                        axisLine={false}
                        interval={0}
                      />
                      <YAxis
                        tick={{ fontSize: 12, fill: '#3f4d63' }}
                        tickLine={false}
                        axisLine={false}
                        width={56}
                        tickFormatter={(v: number) =>
                          `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`
                        }
                      />
                      <Tooltip
                        formatter={(v) => [formatCurrency(String(v)), 'Revenue']}
                        cursor={{ fill: '#eaeef3' }}
                      />
                      <Bar dataKey="revenue" fill="#0f7b6c" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            <section className="border border-line bg-surface p-5" aria-labelledby="recent">
              <h2 id="recent" className="text-lg font-semibold">
                Latest bookings
              </h2>
              {data.recentBookings.length === 0 ? (
                <p className="py-12 text-center text-dim">Nothing booked yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-line">
                  {data.recentBookings.map((b) => (
                    <li key={b.id} className="py-3">
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-medium">{b.eventName}</p>
                        <StatusBadge status={b.status} />
                      </div>
                      <p className="mt-0.5 text-sm text-dim">
                        {b.userName}, {b.tickets} {b.tickets === 1 ? 'ticket' : 'tickets'},{' '}
                        {formatCurrency(b.totalPrice)}
                      </p>
                      <p className="text-xs text-mute">{formatDateTime(b.bookingDate)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
