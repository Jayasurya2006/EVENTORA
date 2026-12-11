import { hashPassword, verifyPassword } from '../../src/utils/password';

describe('password utils', () => {
  it('never returns the plaintext and uses bcrypt format', async () => {
    const hash = await hashPassword('Str0ngPassw0rd!');
    expect(hash).not.toContain('Str0ngPassw0rd!');
    expect(hash).toMatch(/^\$2[aby]\$/);
  });

  it('salts: hashing the same password twice gives different hashes', async () => {
    expect(await hashPassword('Str0ngPassw0rd!')).not.toBe(await hashPassword('Str0ngPassw0rd!'));
  });

  it('verifies correct and rejects wrong passwords', async () => {
    const hash = await hashPassword('Str0ngPassw0rd!');
    await expect(verifyPassword('Str0ngPassw0rd!', hash)).resolves.toBe(true);
    await expect(verifyPassword('wrong', hash)).resolves.toBe(false);
  });
});
