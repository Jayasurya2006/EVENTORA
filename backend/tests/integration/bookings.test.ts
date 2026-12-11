import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma, resetDatabase } from '../helpers/db';
import { bearer, createUser, tokenFor } from '../helpers/auth';
import { createEventRow, inDays } from '../helpers/events';

const app = createApp();
let alice: { id: string; token: string };
let bob: { id: string; token: string };

async function makeUser(email: string) {
  const u = await createUser({ email });
  return { id: u.id, token: tokenFor(u) };
}
const book = (eventId: string, token: string, tickets: unknown) =>
  request(app).post(`/api/events/${eventId}/book`).set(bearer(token)).send({ tickets });
const seatsLeft = async (id: string) =>
  (await prisma.event.findUniqueOrThrow({ where: { id } })).availableSeats;

beforeEach(async () => {
  await resetDatabase();
  alice = await makeUser('alice@example.com');
  bob = await makeUser('bob@example.com');
});
afterAll(() => prisma.$disconnect());

describe('POST /api/events/:id/book', () => {
  it('books tickets, snapshots the price, computes an exact total and reduces seats', async () => {
    const e = await createEventRow({ ticketPrice: '19.99', totalSeats: 10, availableSeats: 10 });
    const res = await book(e.id, alice.token, 3);

    expect(res.status).toBe(201);
    expect(res.body.data.booking).toMatchObject({
      tickets: 3,
      unitPriceAtBooking: '19.99',
      totalPrice: '59.97', // exact Decimal result (floats would drift on cases like 0.1 * 3)
      status: 'CONFIRMED',
    });
    expect(res.body.data.booking.bookingReference).toMatch(/^EVT-[0-9A-Z]{10}$/);
    expect(res.body.data.booking.event).toMatchObject({ id: e.id, name: e.name });
    expect(await seatsLeft(e.id)).toBe(7);
  });

  it('keeps the booked price even if the admin later changes the ticket price', async () => {
    const e = await createEventRow({ ticketPrice: '30.00' });
    const res = await book(e.id, alice.token, 2);
    await prisma.event.update({ where: { id: e.id }, data: { ticketPrice: '99.00' } });

    const mine = await request(app).get('/api/bookings/me').set(bearer(alice.token));
    expect(mine.body.data.bookings[0]).toMatchObject({
      id: res.body.data.booking.id,
      unitPriceAtBooking: '30.00',
      totalPrice: '60.00',
    });
  });

  it('generates unique booking references', async () => {
    const e = await createEventRow({ totalSeats: 50, availableSeats: 50 });
    const refs = new Set<string>();
    for (let i = 0; i < 8; i++)
      refs.add((await book(e.id, alice.token, 1)).body.data.booking.bookingReference);
    expect(refs.size).toBe(8);
  });

  it.each([[0], [-1], [2.5], ['2'], [null], [undefined], [101]])(
    'rejects invalid ticket count %p without touching seats',
    async (tickets) => {
      const e = await createEventRow({ totalSeats: 500, availableSeats: 500 });
      const res = await book(e.id, alice.token, tickets);
      expect(res.status).toBe(400);
      expect(await seatsLeft(e.id)).toBe(500);
      expect(await prisma.booking.count()).toBe(0);
    },
  );

  it('rejects requests for more tickets than available (409) and changes nothing', async () => {
    const e = await createEventRow({ totalSeats: 5, availableSeats: 2 });
    const res = await book(e.id, alice.token, 3);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INSUFFICIENT_SEATS');
    expect(res.body.error.message).toMatch(/2/);
    expect(await seatsLeft(e.id)).toBe(2);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('rejects booking a sold-out event', async () => {
    const e = await createEventRow({ totalSeats: 5, availableSeats: 0 });
    const res = await book(e.id, alice.token, 1);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INSUFFICIENT_SEATS');
  });

  it('rejects booking an event that already started', async () => {
    const e = await createEventRow({ eventDateTime: inDays(-1) });
    const res = await book(e.id, alice.token, 1);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_STARTED');
    expect(await seatsLeft(e.id)).toBe(100);
  });

  it('requires authentication', async () => {
    const e = await createEventRow();
    expect((await request(app).post(`/api/events/${e.id}/book`).send({ tickets: 1 })).status).toBe(
      401,
    );
  });

  it('404s for an unknown event', async () => {
    const res = await book('00000000-0000-4000-8000-000000000000', alice.token, 1);
    expect(res.status).toBe(404);
  });
});

describe('GET /api/bookings/me', () => {
  it('returns only the caller’s bookings, newest first, with event details', async () => {
    const e1 = await createEventRow({ name: 'First' });
    const e2 = await createEventRow({ name: 'Second' });
    await book(e1.id, alice.token, 1);
    await book(e2.id, alice.token, 2);
    await book(e1.id, bob.token, 4);

    const res = await request(app).get('/api/bookings/me').set(bearer(alice.token));
    expect(res.status).toBe(200);
    expect(res.body.data.bookings).toHaveLength(2);
    expect(res.body.data.bookings.map((b: { event: { name: string } }) => b.event.name)).toEqual([
      'Second',
      'First',
    ]);
    expect(res.body.data.bookings[0]).toMatchObject({ canCancel: true, status: 'CONFIRMED' });
    expect(res.body.meta.pagination.totalItems).toBe(2);
  });

  it('is empty for a new user and requires auth', async () => {
    const res = await request(app).get('/api/bookings/me').set(bearer(bob.token));
    expect(res.body.data.bookings).toEqual([]);
    expect((await request(app).get('/api/bookings/me')).status).toBe(401);
  });

  it('marks bookings for started events as not cancellable', async () => {
    const e = await createEventRow();
    await book(e.id, alice.token, 1);
    await prisma.event.update({ where: { id: e.id }, data: { eventDateTime: inDays(-1) } });
    const res = await request(app).get('/api/bookings/me').set(bearer(alice.token));
    expect(res.body.data.bookings[0].canCancel).toBe(false);
  });
});

describe('GET /api/bookings/:id (ticket / passport)', () => {
  it('lets the owner fetch one booking and forbids others', async () => {
    const e = await createEventRow();
    const { id } = (await book(e.id, alice.token, 1)).body.data.booking;
    expect((await request(app).get(`/api/bookings/${id}`).set(bearer(alice.token))).status).toBe(
      200,
    );
    expect((await request(app).get(`/api/bookings/${id}`).set(bearer(bob.token))).status).toBe(403);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  async function booked(tickets = 2) {
    const e = await createEventRow({ totalSeats: 10, availableSeats: 10 });
    const res = await book(e.id, alice.token, tickets);
    return { event: e, bookingId: res.body.data.booking.id as string };
  }
  const cancel = (id: string, token: string) =>
    request(app).post(`/api/bookings/${id}/cancel`).set(bearer(token));

  it('cancels the booking and restores the seats', async () => {
    const { event, bookingId } = await booked(2);
    expect(await seatsLeft(event.id)).toBe(8);
    const res = await cancel(bookingId, alice.token);
    expect(res.status).toBe(200);
    expect(res.body.data.booking).toMatchObject({ status: 'CANCELLED' });
    expect(res.body.data.booking.cancelledAt).toBeTruthy();
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it('forbids cancelling someone else’s booking and changes nothing', async () => {
    const { event, bookingId } = await booked(2);
    const res = await cancel(bookingId, bob.token);
    expect(res.status).toBe(403);
    expect(await seatsLeft(event.id)).toBe(8);
    expect((await prisma.booking.findUniqueOrThrow({ where: { id: bookingId } })).status).toBe(
      'CONFIRMED',
    );
  });

  it('prevents double cancellation and restores seats only once', async () => {
    const { event, bookingId } = await booked(2);
    await cancel(bookingId, alice.token);
    const again = await cancel(bookingId, alice.token);
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe('ALREADY_CANCELLED');
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it('cannot cancel after the event has started', async () => {
    const { event, bookingId } = await booked(2);
    await prisma.event.update({ where: { id: event.id }, data: { eventDateTime: inDays(-1) } });
    const res = await cancel(bookingId, alice.token);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_STARTED');
    expect(await seatsLeft(event.id)).toBe(8);
  });

  it('404s for unknown bookings, 400s for malformed ids and requires auth', async () => {
    expect((await cancel('00000000-0000-4000-8000-000000000000', alice.token)).status).toBe(404);
    expect((await cancel('nope', alice.token)).status).toBe(400);
    expect(
      (await request(app).post('/api/bookings/00000000-0000-4000-8000-000000000000/cancel')).status,
    ).toBe(401);
  });

  it('lets the user book again after cancelling', async () => {
    const { event, bookingId } = await booked(10);
    expect((await book(event.id, bob.token, 1)).status).toBe(409);
    await cancel(bookingId, alice.token);
    expect((await book(event.id, bob.token, 1)).status).toBe(201);
  });
});
