import { Prisma, type User } from '@prisma/client';
import { prisma } from '../config/database';

export const userRepository = {
  findByEmail: (email: string): Promise<User | null> =>
    prisma.user.findUnique({ where: { email } }),
  findById: (id: string): Promise<User | null> => prisma.user.findUnique({ where: { id } }),
  create: (data: Prisma.UserCreateInput): Promise<User> => prisma.user.create({ data }),
};

export function isUniqueViolation(err: unknown): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002';
}
