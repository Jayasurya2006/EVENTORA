import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma, resetDatabase } from '../helpers/db';
import { bearer, createUser, tokenFor } from '../helpers/auth';
import { createEventRow, inDays, validEventBody } from '../helpers/events';

const app = createApp();
let admin: string;
let user: string;

beforeEach(async () => {
  await resetDatabase();
  admin = tokenFor(await createUser({ role: 'ADMIN' }));
  user = tokenFor(await createUser({ role: 'USER' }));
});
afterAll(() => prisma.$disconnect());

describe('authorization on event management', () => {
  it('rejects unauthenticated create (401)', async () => {
    expect((await request(app).post('/api/events').send(validEventBody())).status).toBe(401);
  });
  it('a normal user cannot create events (403)', async () => {
    const res = await request(app).post('/api/events').set(bearer(user)).send(validEventBody());
    expect(res.status).toBe(403);
    expect(await prisma.event.count()).toBe(0);
  });
  it('a normal user cannot update, delete or add seats (403)', async () => {
    const e = await createEventRow();
    expect(
      (await request(app).put(`/api/events/${e.id}`).set(bearer(user)).send({ name: 'x1' })).status,
    ).toBe(403);
    expect((await request(app).delete(`/api/events/${e.id}`).set(bearer(user))).status).toBe(403);
    expect(
      (
        await request(app)
          .post(`/api/events/${e.id}/add-seats`)
          .set(bearer(user))
          .send({ seats: 5 })
      ).status,
    ).toBe(403);
    expect(await prisma.event.count()).toBe(1);
  });
});

describe('POST /api/events', () => {
  it('lets an admin create an event; available seats default to total seats', async () => {
    const res = await request(app).post('/api/events').set(bearer(admin)).send(validEventBody());
    expect(res.status).toBe(201);
    expect(res.body.data.event).toMatchObject({
      eventCode: 'JAZZ-2027',
      name: 'Midnight Jazz',
      ticketPrice: '49.50',
      totalSeats: 200,
      availableSeats: 200,
      isSoldOut: false,
      hasStarted: false,
    });
  });

  it('normalises event codes to upper case and rejects duplicates with 409', async () => {
    await request(app)
      .post('/api/events')
      .set(bearer(admin))
      .send(validEventBody({ eventCode: 'abc-1' }));
    const dup = await request(app)
      .post('/api/events')
      .set(bearer(admin))
      .send(validEventBody({ eventCode: 'ABC-1' }));
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('CONFLICT');
  });

  it.each([
    ['name', { name: '' }],
    ['venue', { venue: '  ' }],
    ['category', { category: '' }],
    ['eventCode', { eventCode: '' }],
  ])('requires %s', async (field, patch) => {
    const res = await request(app)
      .post('/api/events')
      .set(bearer(admin))
      .send(validEventBody(patch));
    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: field })]),
    );
  });

  it('rejects an invalid date', async () => {
    const res = await request(app)
      .post('/api/events')
      .set(bearer(admin))
      .send(validEventBody({ eventDateTime: 'tomorrow-ish' }));
    expect(res.status).toBe(400);
  });

  it('rejects an event in the past', async () => {
    const res = await request(app)
      .post('/api/events')
      .set(bearer(admin))
      .send(validEventBody({ eventDateTime: inDays(-1).toISOString() }));
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].message).toMatch(/future/i);
  });

  it('rejects a negative price and more than 2 decimal places', async () => {
    expect(
      (
        await request(app)
          .post('/api/events')
          .set(bearer(admin))
          .send(validEventBody({ ticketPrice: -5 }))
      ).status,
    ).toBe(400);
    expect(
      (
        await request(app)
          .post('/api/events')
          .set(bearer(admin))
          .send(validEventBody({ ticketPrice: 10.123 }))
      ).status,
    ).toBe(400);
  });

  it('allows a free event (price 0)', async () => {
    const res = await request(app)
      .post('/api/events')
      .set(bearer(admin))
      .send(validEventBody({ ticketPrice: 0 }));
    expect(res.status).toBe(201);
    expect(res.body.data.event.ticketPrice).toBe('0.00');
  });

  it.each([[0], [-3], [10.5], ['ten']])('rejects invalid totalSeats %p', async (totalSeats) => {
    const res = await request(app)
      .post('/api/events')
      .set(bearer(admin))
      .send(validEventBody({ totalSeats }));
    expect(res.status).toBe(400);
  });

  it('rejects availableSeats greater than totalSeats', async () => {
    const res = await request(app)
      .post('/api/events')
      .set(bearer(admin))
      .send(validEventBody({ totalSeats: 10, availableSeats: 11 }));
    expect(res.status).toBe(400);
  });
});

describe('GET /api/events (listing, filtering, sorting, pagination)', () => {
  it('is public and returns only upcoming events by default, with pagination meta', async () => {
    await createEventRow({ name: 'Past Show', eventDateTime: inDays(-2) });
    await createEventRow({ name: 'Future Show' });
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(200);
    expect(res.body.data.events.map((e: { name: string }) => e.name)).toEqual(['Future Show']);
    expect(res.body.meta.pagination).toMatchObject({
      page: 1,
      pageSize: 12,
      totalItems: 1,
      totalPages: 1,
      hasNextPage: false,
    });
  });

  it('only admins can include past events', async () => {
    await createEventRow({ name: 'Past Show', eventDateTime: inDays(-2) });
    const asUser = await request(app).get('/api/events?includePast=true').set(bearer(user));
    expect(asUser.body.data.events).toHaveLength(0);
    const asAdmin = await request(app).get('/api/events?includePast=true').set(bearer(admin));
    expect(asAdmin.body.data.events).toHaveLength(1);
  });

  it('paginates and sorts', async () => {
    for (let i = 1; i <= 5; i++) await createEventRow({ name: `E${i}`, eventDateTime: inDays(i) });
    const p1 = await request(app).get('/api/events?pageSize=2&page=1');
    const p3 = await request(app).get('/api/events?pageSize=2&page=3');
    expect(p1.body.data.events.map((e: { name: string }) => e.name)).toEqual(['E1', 'E2']);
    expect(p1.body.meta.pagination).toMatchObject({
      totalItems: 5,
      totalPages: 3,
      hasNextPage: true,
      hasPreviousPage: false,
    });
    expect(p3.body.data.events.map((e: { name: string }) => e.name)).toEqual(['E5']);

    const desc = await request(app).get('/api/events?sortBy=eventDateTime&order=desc&pageSize=1');
    expect(desc.body.data.events[0].name).toBe('E5');
  });

  it('sorts by ticket price', async () => {
    await createEventRow({ name: 'Cheap', ticketPrice: '5.00' });
    await createEventRow({ name: 'Pricey', ticketPrice: '90.00' });
    const res = await request(app).get('/api/events?sortBy=ticketPrice&order=desc');
    expect(res.body.data.events.map((e: { name: string }) => e.name)).toEqual(['Pricey', 'Cheap']);
  });

  it('filters by category (case-insensitive)', async () => {
    await createEventRow({ name: 'Gig', category: 'Music' });
    await createEventRow({ name: 'Match', category: 'Sports' });
    const res = await request(app).get('/api/events?category=music');
    expect(res.body.data.events.map((e: { name: string }) => e.name)).toEqual(['Gig']);
  });

  it('filters by price range', async () => {
    await createEventRow({ name: 'A', ticketPrice: '10.00' });
    await createEventRow({ name: 'B', ticketPrice: '50.00' });
    await createEventRow({ name: 'C', ticketPrice: '100.00' });
    const res = await request(app).get('/api/events?minPrice=20&maxPrice=60');
    expect(res.body.data.events.map((e: { name: string }) => e.name)).toEqual(['B']);
  });

  it('rejects minPrice greater than maxPrice', async () => {
    expect((await request(app).get('/api/events?minPrice=50&maxPrice=10')).status).toBe(400);
  });

  it('filters by a calendar date (UTC day)', async () => {
    const day = inDays(5);
    day.setUTCHours(18, 0, 0, 0);
    await createEventRow({ name: 'On Day', eventDateTime: day });
    await createEventRow({ name: 'Other Day', eventDateTime: inDays(9) });
    const res = await request(app).get(`/api/events?date=${day.toISOString().slice(0, 10)}`);
    expect(res.body.data.events.map((e: { name: string }) => e.name)).toEqual(['On Day']);
  });

  it('validates query parameters', async () => {
    expect((await request(app).get('/api/events?page=0')).status).toBe(400);
    expect((await request(app).get('/api/events?pageSize=500')).status).toBe(400);
    expect((await request(app).get('/api/events?sortBy=password')).status).toBe(400);
    expect((await request(app).get('/api/events?date=31-12-2027')).status).toBe(400);
  });
});

describe('GET /api/events/search', () => {
  it('matches event name or venue, case-insensitively', async () => {
    await createEventRow({ name: 'Rock Revival', venue: 'Arena One' });
    await createEventRow({ name: 'Quiet Night', venue: 'The Rockery' });
    await createEventRow({ name: 'Stand-up', venue: 'Comedy Club' });
    const res = await request(app).get('/api/events/search?q=ROCK');
    expect(res.status).toBe(200);
    expect(res.body.data.events.map((e: { name: string }) => e.name).sort()).toEqual([
      'Quiet Night',
      'Rock Revival',
    ]);
  });

  it('requires a search term', async () => {
    expect((await request(app).get('/api/events/search')).status).toBe(400);
  });

  it('combines search with filters', async () => {
    await createEventRow({ name: 'Rock A', category: 'Music' });
    await createEventRow({ name: 'Rock B', category: 'Sports' });
    const res = await request(app).get('/api/events/search?q=rock&category=Sports');
    expect(res.body.data.events.map((e: { name: string }) => e.name)).toEqual(['Rock B']);
  });
});

describe('GET /api/events/:id', () => {
  it('returns an event with derived fields', async () => {
    const e = await createEventRow({ totalSeats: 10, availableSeats: 0 });
    const res = await request(app).get(`/api/events/${e.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.event).toMatchObject({ id: e.id, bookedSeats: 10, isSoldOut: true });
  });
  it('marks started events', async () => {
    const e = await createEventRow({ eventDateTime: inDays(-1) });
    const res = await request(app).get(`/api/events/${e.id}`);
    expect(res.body.data.event.hasStarted).toBe(true);
  });
  it('404s for an unknown id and 400s for a malformed id', async () => {
    expect(
      (await request(app).get('/api/events/00000000-0000-4000-8000-000000000000')).status,
    ).toBe(404);
    expect((await request(app).get('/api/events/not-a-uuid')).status).toBe(400);
  });
});

describe('PUT /api/events/:id', () => {
  it('lets an admin update fields', async () => {
    const e = await createEventRow();
    const res = await request(app)
      .put(`/api/events/${e.id}`)
      .set(bearer(admin))
      .send({ name: 'Renamed', ticketPrice: 75 });
    expect(res.status).toBe(200);
    expect(res.body.data.event).toMatchObject({ name: 'Renamed', ticketPrice: '75.00' });
  });

  it('cannot reduce total seats below seats already booked', async () => {
    const e = await createEventRow({ totalSeats: 10, availableSeats: 4 }); // 6 booked
    const bad = await request(app)
      .put(`/api/events/${e.id}`)
      .set(bearer(admin))
      .send({ totalSeats: 5 });
    expect(bad.status).toBe(409);
    const ok = await request(app)
      .put(`/api/events/${e.id}`)
      .set(bearer(admin))
      .send({ totalSeats: 8 });
    expect(ok.status).toBe(200);
    expect(ok.body.data.event).toMatchObject({ totalSeats: 8, availableSeats: 2 });
  });

  it('rejects moving an event into the past, empty updates and duplicate codes', async () => {
    const e = await createEventRow();
    const other = await createEventRow({ eventCode: 'TAKEN-1' });
    expect(
      (
        await request(app)
          .put(`/api/events/${e.id}`)
          .set(bearer(admin))
          .send({ eventDateTime: inDays(-3).toISOString() })
      ).status,
    ).toBe(400);
    expect((await request(app).put(`/api/events/${e.id}`).set(bearer(admin)).send({})).status).toBe(
      400,
    );
    expect(
      (
        await request(app)
          .put(`/api/events/${e.id}`)
          .set(bearer(admin))
          .send({ eventCode: other.eventCode })
      ).status,
    ).toBe(409);
  });

  it('404s for an unknown event', async () => {
    const res = await request(app)
      .put('/api/events/00000000-0000-4000-8000-000000000000')
      .set(bearer(admin))
      .send({ name: 'Nope!' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/events/:id', () => {
  it('deletes an event that has no bookings (204)', async () => {
    const e = await createEventRow();
    expect((await request(app).delete(`/api/events/${e.id}`).set(bearer(admin))).status).toBe(204);
    expect(await prisma.event.count()).toBe(0);
  });

  it('refuses to delete an event with booking history (409) to protect booking integrity', async () => {
    const e = await createEventRow();
    const u = await createUser();
    await prisma.booking.create({
      data: {
        bookingReference: 'EVT-REF000001',
        userId: u.id,
        eventId: e.id,
        tickets: 1,
        unitPriceAtBooking: e.ticketPrice,
        totalPrice: e.ticketPrice,
        status: 'CANCELLED',
      },
    });
    const res = await request(app).delete(`/api/events/${e.id}`).set(bearer(admin));
    expect(res.status).toBe(409);
    expect(await prisma.event.count()).toBe(1);
  });

  it('404s for an unknown event', async () => {
    expect(
      (
        await request(app)
          .delete('/api/events/00000000-0000-4000-8000-000000000000')
          .set(bearer(admin))
      ).status,
    ).toBe(404);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  it('adds seats to both total and available capacity', async () => {
    const e = await createEventRow({ totalSeats: 10, availableSeats: 3 });
    const res = await request(app)
      .post(`/api/events/${e.id}/add-seats`)
      .set(bearer(admin))
      .send({ seats: 15 });
    expect(res.status).toBe(200);
    expect(res.body.data.event).toMatchObject({ totalSeats: 25, availableSeats: 18 });
  });

  it.each([[0], [-1], [2.5], ['5x']])('rejects invalid seat count %p', async (seats) => {
    const e = await createEventRow();
    expect(
      (await request(app).post(`/api/events/${e.id}/add-seats`).set(bearer(admin)).send({ seats }))
        .status,
    ).toBe(400);
  });

  it('is atomic under concurrency: 10 parallel +5 calls add exactly 50', async () => {
    const e = await createEventRow({ totalSeats: 10, availableSeats: 10 });
    await Promise.all(
      Array.from({ length: 10 }, () =>
        request(app).post(`/api/events/${e.id}/add-seats`).set(bearer(admin)).send({ seats: 5 }),
      ),
    );
    const after = await prisma.event.findUniqueOrThrow({ where: { id: e.id } });
    expect(after).toMatchObject({ totalSeats: 60, availableSeats: 60 });
  });

  it('refuses to add seats to an event that already started', async () => {
    const e = await createEventRow({ eventDateTime: inDays(-1) });
    const res = await request(app)
      .post(`/api/events/${e.id}/add-seats`)
      .set(bearer(admin))
      .send({ seats: 5 });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_STARTED');
  });
});
