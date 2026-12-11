import { prisma, resetDatabase } from '../helpers/db';
import { seed } from '../../prisma/seed';

const adminCreds = { adminEmail: 'Seed.Admin@Example.com', adminPassword: 'Seed-Passw0rd!x' };

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe('seed script', () => {
  it('creates an ADMIN from supplied credentials with a hashed password', async () => {
    await seed(adminCreds);
    const admin = await prisma.user.findUniqueOrThrow({
      where: { email: 'seed.admin@example.com' },
    });
    expect(admin.role).toBe('ADMIN');
    expect(admin.passwordHash).not.toContain(adminCreds.adminPassword);
    expect(admin.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  it('creates upcoming sample events across several categories', async () => {
    await seed(adminCreds);
    const events = await prisma.event.findMany();
    expect(events.length).toBeGreaterThanOrEqual(10);
    expect(new Set(events.map((e) => e.category)).size).toBeGreaterThanOrEqual(5);
    expect(events.every((e) => e.eventDateTime.getTime() > Date.now())).toBe(true);
    expect(events.every((e) => e.availableSeats === e.totalSeats)).toBe(true);
  });

  it('is idempotent: running twice does not duplicate or reset data', async () => {
    await seed(adminCreds);
    const first = await prisma.event.findFirstOrThrow();
    await prisma.event.update({
      where: { id: first.id },
      data: { availableSeats: first.totalSeats - 3 },
    });
    await seed(adminCreds);
    expect(await prisma.user.count()).toBe(1);
    const after = await prisma.event.findUniqueOrThrow({ where: { id: first.id } });
    expect(after.availableSeats).toBe(first.totalSeats - 3);
  });

  it('refuses to run without admin credentials (no default passwords)', async () => {
    await expect(seed({ adminEmail: undefined, adminPassword: undefined })).rejects.toThrow(
      /SEED_ADMIN_EMAIL/,
    );
    await expect(seed({ adminEmail: 'a@b.co', adminPassword: 'weak' })).rejects.toThrow(
      /password/i,
    );
  });
});
