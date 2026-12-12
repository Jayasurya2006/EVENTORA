import { Prisma, type Event } from '@prisma/client';
import { prisma } from '../config/database';

export const eventRepository = {
  findById: (id: string): Promise<Event | null> => prisma.event.findUnique({ where: { id } }),

  async findPage(
    where: Prisma.EventWhereInput,
    orderBy: Prisma.EventOrderByWithRelationInput[],
    skip: number,
    take: number,
  ): Promise<{ items: Event[]; total: number }> {
    const [items, total] = await Promise.all([
      prisma.event.findMany({ where, orderBy, skip, take }),
      prisma.event.count({ where }),
    ]);

    return { items, total };
  },

  create: (data: Prisma.EventCreateInput): Promise<Event> => prisma.event.create({ data }),

  updateWhere: async (
    where: Prisma.EventWhereInput,
    data: Prisma.EventUpdateManyMutationInput,
  ): Promise<number> => (await prisma.event.updateMany({ where, data })).count,

  delete: (id: string): Promise<Event> => prisma.event.delete({ where: { id } }),
};

export const isPrismaError = (err: unknown, code: string): boolean =>
  err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;

export const isForeignKeyConstraintError = (err: unknown): boolean => {
  const visited = new Set<object>();

  const check = (value: unknown): boolean => {
    if (typeof value !== 'object' || value === null || visited.has(value)) {
      return false;
    }

    visited.add(value);

    if ('kind' in value) {
      const error = value as { kind?: unknown; code?: unknown };

      if (
        error.kind === 'ForeignKeyConstraintViolation' ||
        (error.kind === 'postgres' && (error.code === '23001' || error.code === '23503'))
      ) {
        return true;
      }
    }

    if ('cause' in value) {
      return check(value.cause);
    }

    return false;
  };

  return check(err);
};
