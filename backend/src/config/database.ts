import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { env } from './env';

// Prisma 6 "client" engine + pg driver adapter: queries run in JS over node-postgres.
const adapter = new PrismaPg({ connectionString: env().DATABASE_URL });

export const prisma = new PrismaClient({ adapter });
