import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma, resetDatabase } from '../helpers/db';
import { bearer, createUser, tokenFor } from '../helpers/auth';
import { createEventRow } from '../helpers/events';

const app = createApp();

async function makeTokens(n: number) {
  const tokens: string[] = [];
  for (let i = 0; i < n; i++) tokens.push(tokenFor(await createUser()));
  return tokens;
}
const book = (eventId: string, token: string, tickets: number) =>
  request(app).post(`/api/events/${eventId}/book`).set(bearer(token)).send({ tickets });

/** The invariant that must hold no matter how requests interleave. */
async function expectConsistent(eventId: string) {
  const event = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
  const confirmed = await prisma.booking.aggregate({
    where: { eventId, status: 'CONFIRMED' },
    _sum: { tickets: true },
  });
  const sold = confirmed._sum.tickets ?? 0;
  expect(event.availableSeats).toBeGreaterThanOrEqual(0);
  expect(event.availableSeats).toBeLessThanOrEqual(event.totalSeats);
  expect(sold).toBeLessThanOrEqual(event.totalSeats);
  expect(event.totalSeats - event.availableSeats).toBe(sold);
  return { event, sold };
}

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe('concurrency safety', () => {
  it('never oversells: 30 simultaneous single-ticket bookings for 10 seats', async () => {
    const e = await createEventRow({ totalSeats: 10, availableSeats: 10 });
    const tokens = await makeTokens(30);

    const results = await Promise.all(tokens.map((t) => book(e.id, t, 1)));

    const ok = results.filter((r) => r.status === 201);
    const rejected = results.filter((r) => r.status === 409);
    expect(ok).toHaveLength(10);
    expect(rejected).toHaveLength(20);
    expect(rejected.every((r) => r.body.error.code === 'INSUFFICIENT_SEATS')).toBe(true);
    const { event, sold } = await expectConsistent(e.id);
    expect(event.availableSeats).toBe(0);
    expect(sold).toBe(10);
  });

  it('last-seat race: two users, one seat, exactly one winner', async () => {
    const e = await createEventRow({ totalSeats: 1, availableSeats: 1 });
    const [a, b] = await makeTokens(2);
    const results = await Promise.all([book(e.id, a!, 1), book(e.id, b!, 1)]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    const { event } = await expectConsistent(e.id);
    expect(event.availableSeats).toBe(0);
  });

  it('mixed quantities never exceed capacity and seats never go negative', async () => {
    const e = await createEventRow({ totalSeats: 10, availableSeats: 10 });
    const tokens = await makeTokens(14);
    const qty = [3, 2, 1, 3, 2, 1, 3, 2, 1, 3, 2, 1, 3, 2];
    const results = await Promise.all(tokens.map((t, i) => book(e.id, t, qty[i]!)));
    expect(results.every((r) => r.status === 201 || r.status === 409)).toBe(true);
    const { sold } = await expectConsistent(e.id);
    const acceptedTotal = results.reduce((s, r, i) => s + (r.status === 201 ? qty[i]! : 0), 0);
    expect(sold).toBe(acceptedTotal);
    expect(sold).toBeLessThanOrEqual(10);
  });

  it('parallel cancellations of one booking restore seats exactly once', async () => {
    const e = await createEventRow({ totalSeats: 10, availableSeats: 10 });
    const [token] = await makeTokens(1);
    const bookingId = (await book(e.id, token!, 4)).body.data.booking.id as string;

    const results = await Promise.all(
      Array.from({ length: 8 }, () =>
        request(app).post(`/api/bookings/${bookingId}/cancel`).set(bearer(token!)),
      ),
    );

    expect(results.filter((r) => r.status === 200)).toHaveLength(1);
    expect(results.filter((r) => r.status === 409)).toHaveLength(7);
    const { event } = await expectConsistent(e.id);
    expect(event.availableSeats).toBe(10); // 10 - 4 + 4, never 14
  });

  it('interleaved bookings and cancellations keep seat accounting exact', async () => {
    const e = await createEventRow({ totalSeats: 6, availableSeats: 6 });
    const tokens = await makeTokens(12);
    const first = await Promise.all(tokens.slice(0, 6).map((t) => book(e.id, t, 1)));
    const ids = first.map((r) => r.body.data.booking.id as string);

    // cancel three bookings while six other users fight for the freed seats
    const mixed = await Promise.all([
      ...ids
        .slice(0, 3)
        .map((id, i) => request(app).post(`/api/bookings/${id}/cancel`).set(bearer(tokens[i]!))),
      ...tokens.slice(6).map((t) => book(e.id, t, 1)),
    ]);

    expect(mixed.every((r) => [200, 201, 409].includes(r.status))).toBe(true);
    await expectConsistent(e.id);
  });
});
