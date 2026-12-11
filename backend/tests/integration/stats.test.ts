import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma, resetDatabase } from '../helpers/db';
import { bearer, createUser, tokenFor } from '../helpers/auth';
import { createEventRow, inDays } from '../helpers/events';

const app = createApp();
let admin: string;
let userToken: string;
let userId: string;

async function bookFor(eventId: string, tickets: number) {
  return request(app).post(`/api/events/${eventId}/book`).set(bearer(userToken)).send({ tickets });
}

beforeEach(async () => {
  await resetDatabase();
  admin = tokenFor(await createUser({ role: 'ADMIN' }));
  const u = await createUser();
  userId = u.id;
  userToken = tokenFor(u);
});
afterAll(() => prisma.$disconnect());

describe('GET /api/events/:id/stats', () => {
  it('reports seats, bookings and exact revenue (cancelled bookings excluded from revenue)', async () => {
    const e = await createEventRow({ ticketPrice: '19.99', totalSeats: 20, availableSeats: 20 });
    await bookFor(e.id, 3);
    const second = await bookFor(e.id, 2);
    await request(app)
      .post(`/api/bookings/${second.body.data.booking.id}/cancel`)
      .set(bearer(userToken));

    const res = await request(app).get(`/api/events/${e.id}/stats`).set(bearer(admin));
    expect(res.status).toBe(200);
    expect(res.body.data.stats).toMatchObject({
      eventId: e.id,
      totalSeats: 20,
      availableSeats: 17,
      bookedSeats: 3,
      confirmedBookings: 1,
      cancelledBookings: 1,
      ticketsSold: 3,
      revenue: '59.97',
      occupancyPercent: 15,
    });
  });

  it('is admin only', async () => {
    const e = await createEventRow();
    expect(
      (await request(app).get(`/api/events/${e.id}/stats`).set(bearer(userToken))).status,
    ).toBe(403);
    expect((await request(app).get(`/api/events/${e.id}/stats`)).status).toBe(401);
  });

  it('404s for an unknown event', async () => {
    const res = await request(app)
      .get('/api/events/00000000-0000-4000-8000-000000000000/stats')
      .set(bearer(admin));
    expect(res.status).toBe(404);
  });
});

describe('GET /api/admin/overview', () => {
  it('summarises the platform for admins', async () => {
    const a = await createEventRow({ name: 'Alpha', ticketPrice: '10.00' });
    const b = await createEventRow({ name: 'Beta', ticketPrice: '50.00' });
    await createEventRow({ name: 'Old', eventDateTime: inDays(-3) });
    await bookFor(a.id, 2); // 20.00
    await bookFor(b.id, 1); // 50.00

    const res = await request(app).get('/api/admin/overview').set(bearer(admin));
    expect(res.status).toBe(200);
    const { totals, topEvents, recentBookings } = res.body.data.overview;
    expect(totals).toMatchObject({
      events: 3,
      upcomingEvents: 2,
      confirmedBookings: 2,
      ticketsSold: 3,
      revenue: '70.00',
    });
    expect(totals.users).toBeGreaterThanOrEqual(2);
    expect(topEvents.map((t: { name: string }) => t.name)).toEqual(['Beta', 'Alpha']);
    expect(topEvents[0]).toMatchObject({ ticketsSold: 1, revenue: '50.00' });
    expect(recentBookings).toHaveLength(2);
    expect(recentBookings[0]).toMatchObject({
      userName: expect.any(String),
      eventName: expect.any(String),
    });
    expect(userId).toBeTruthy();
  });

  it('is admin only', async () => {
    expect((await request(app).get('/api/admin/overview').set(bearer(userToken))).status).toBe(403);
  });
});
