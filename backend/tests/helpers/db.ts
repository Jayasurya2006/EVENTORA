import { prisma } from '../../src/config/database';

/** Empties every table between tests (fast, keeps the schema). */
export async function resetDatabase(): Promise<void> {
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "bookings", "events", "users" RESTART IDENTITY CASCADE',
  );
}

export { prisma };
