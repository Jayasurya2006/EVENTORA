import type { User } from '@prisma/client';
import { userRepository, isUniqueViolation } from '../repositories/user.repository';
import { hashPassword, verifyPassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { AppError } from '../utils/app-error';
import type { LoginInput, RegisterInput } from '../validators/auth.validator';

export type PublicUser = Pick<User, 'id' | 'fullName' | 'email' | 'role' | 'createdAt'>;

export function toPublicUser(u: User): PublicUser {
  return { id: u.id, fullName: u.fullName, email: u.email, role: u.role, createdAt: u.createdAt };
}

// A real bcrypt hash of a random string: lets us spend the same time on unknown emails.
const DUMMY_HASH = '$2b$12$C6UzMDM.H6dfI/f/IKcEeO5J1ZIytm1g8FvOZ2NQy7FqS8m0eBvHa';

export const authService = {
  async register(input: RegisterInput): Promise<PublicUser> {
    if (await userRepository.findByEmail(input.email)) {
      throw AppError.conflict('An account with this email already exists');
    }
    try {
      const user = await userRepository.create({
        fullName: input.fullName,
        email: input.email,
        passwordHash: await hashPassword(input.password),
        // role is never taken from input: the DB default (USER) applies.
      });
      return toPublicUser(user);
    } catch (err) {
      // Two simultaneous sign-ups: the UNIQUE index is the real guard.
      if (isUniqueViolation(err))
        throw AppError.conflict('An account with this email already exists');
      throw err;
    }
  },

  async login(input: LoginInput): Promise<{ token: string; user: PublicUser }> {
    const user = await userRepository.findByEmail(input.email);
    const ok = await verifyPassword(input.password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }
    return { token: signToken({ id: user.id, role: user.role }), user: toPublicUser(user) };
  },

  async me(userId: string): Promise<PublicUser> {
    const user = await userRepository.findById(userId);
    if (!user) throw AppError.unauthenticated();
    return toPublicUser(user);
  },
};
