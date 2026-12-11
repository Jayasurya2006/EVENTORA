import { randomInt } from 'node:crypto';

// Crockford-style alphabet: no I, L, O, U -> easy to read aloud and hard to mistype.
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/** e.g. EVT-7K3M9Q2XPA (32^10 combinations; uniqueness is also enforced by a DB UNIQUE index). */
export function generateBookingReference(): string {
  let out = '';
  for (let i = 0; i < 10; i++) out += ALPHABET[randomInt(ALPHABET.length)];
  return `EVT-${out}`;
}
