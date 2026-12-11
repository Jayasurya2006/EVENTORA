import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { prisma } from './db';

export const TEST_PASSWORD = 'Str0ngPassw0rd!';

export async function createUser(
  opts: { email?: string; role?: 'USER' | 'ADMIN'; fullName?: string } = {},
) {
  return prisma.user.create({
    data: {
      fullName: opts.fullName ?? 'Test Person',
      email: opts.email ?? `user-${Math.random().toString(36).slice(2)}@example.com`,
      passwordHash: await bcrypt.hash(TEST_PASSWORD, 4),
      role: opts.role ?? 'USER',
    },
  });
}

export function tokenFor(
  user: { id: string; role: string },
  expiresIn: jwt.SignOptions['expiresIn'] = '1h',
) {
  return jwt.sign({ role: user.role }, process.env.JWT_SECRET as string, {
    subject: user.id,
    expiresIn,
  });
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
