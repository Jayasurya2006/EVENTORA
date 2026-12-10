import { Prisma } from '@prisma/client';
import { prisma, resetDatabase } from '../helpers/db';

const future = () => new Date(Date.now() + 7 * 24 * 3600 * 1000);

async function makeUser(email = 'a@example.com') {
  return prisma.user.create({ data: { fullName: 'Asha Rao', email, passwordHash: 'x' } });
}
async function makeEvent(overrides: Partial<Prisma.EventUncheckedCreateInput> = {}) {
  return prisma.event.create({
    data: {
      eventCode: 'EVT-1',
      name: 'Jazz Night',
      venue: 'Blue Hall',
      category: 'Music',
      eventDateTime: future(),
      ticketPrice: new Prisma.Decimal('19.99'),
      totalSeats: 10,
      availableSeats: 10,
      ...overrides,
    },
  });
}

describe('database schema', () => {
  beforeEach(resetDatabase);
  afterAll(() => prisma.$disconnect());

  it('rejects duplicate user emails', async () => {
    await makeUser();
    await expect(makeUser()).rejects.toMatchObject({ code: 'P2002' });
  });

  it('rejects duplicate event codes', async () => {
    await makeEvent();
    await expect(makeEvent()).rejects.toMatchObject({ code: 'P2002' });
  });

  it('defaults new users to the USER role', async () => {
    expect((await makeUser()).role).toBe('USER');
  });

  it('stores money as exact decimals (no floating point drift)', async () => {
    const event = await makeEvent({ ticketPrice: new Prisma.Decimal('0.10') });
    const total = event.ticketPrice.mul(3);
    expect(total.toFixed(2)).toBe('0.30'); // 0.1 * 3 === 0.30000000000000004 in floats
  });

  it('CHECK constraint: available seats can never exceed total seats', async () => {
    await expect(makeEvent({ totalSeats: 5, availableSeats: 6 })).rejects.toBeDefined();
  });

  it('CHECK constraint: available seats can never go negative', async () => {
    const event = await makeEvent({ totalSeats: 5, availableSeats: 1 });
    await expect(
      prisma.event.update({ where: { id: event.id }, data: { availableSeats: { decrement: 2 } } }),
    ).rejects.toBeDefined();
  });

  it('CHECK constraint: ticket price cannot be negative', async () => {
    await expect(makeEvent({ ticketPrice: new Prisma.Decimal('-1') })).rejects.toBeDefined();
  });

  it('foreign key RESTRICT: an event with bookings cannot be deleted', async () => {
    const user = await makeUser();
    const event = await makeEvent();
    await prisma.booking.create({
      data: {
        bookingReference: 'EVT-TESTREF01',
        userId: user.id,
        eventId: event.id,
        tickets: 1,
        unitPriceAtBooking: event.ticketPrice,
        totalPrice: event.ticketPrice,
      },
    });
    await expect(prisma.event.delete({ where: { id: event.id } })).rejects.toMatchObject({
      code: 'P2003',
    });
  });
});
