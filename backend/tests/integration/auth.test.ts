import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../../src/app';
import { prisma, resetDatabase } from '../helpers/db';
import { bearer, createUser, TEST_PASSWORD, tokenFor } from '../helpers/auth';

const app = createApp();
const valid = { fullName: 'Asha Rao', email: 'asha@example.com', password: TEST_PASSWORD };

describe('POST /api/auth/register', () => {
  beforeEach(resetDatabase);
  afterAll(() => prisma.$disconnect());

  it('creates a USER, hashes the password and never leaks the hash', async () => {
    const res = await request(app).post('/api/auth/register').send(valid);

    expect(res.status).toBe(201);
    expect(res.body.data.user).toMatchObject({
      fullName: 'Asha Rao',
      email: 'asha@example.com',
      role: 'USER',
    });
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|password/i);

    const row = await prisma.user.findUniqueOrThrow({ where: { email: 'asha@example.com' } });
    expect(row.passwordHash).not.toBe(TEST_PASSWORD);
    expect(row.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  it('ignores a client-supplied ADMIN role (no privilege escalation)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...valid, role: 'ADMIN' });
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('USER');
  });

  it('rejects a duplicate email, case-insensitively, with 409', async () => {
    await request(app).post('/api/auth/register').send(valid);
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...valid, email: 'ASHA@Example.com' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('rejects an invalid email with field details', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...valid, email: 'not-an-email' });
    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: 'email' })]),
    );
  });

  it.each([
    ['too short', 'Ab1!'],
    ['no uppercase', 'alllowercase1'],
    ['no lowercase', 'ALLUPPERCASE1'],
    ['no digit', 'NoDigitsHereAtAll'],
  ])('rejects a weak password (%s)', async (_label, password) => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...valid, password });
    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: 'password' })]),
    );
  });

  it('rejects a missing name', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: valid.email, password: valid.password });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(resetDatabase);

  it('returns a signed JWT carrying user id and role', async () => {
    const user = await createUser({ email: 'login@example.com', role: 'ADMIN' });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: TEST_PASSWORD });

    expect(res.status).toBe(200);
    const claims = jwt.verify(
      res.body.data.token,
      process.env.JWT_SECRET as string,
    ) as jwt.JwtPayload;
    expect(claims.sub).toBe(user.id);
    expect(claims.role).toBe('ADMIN');
    expect(claims.exp).toBeGreaterThan(claims.iat as number);
    expect(res.body.data.user).toMatchObject({ email: 'login@example.com', role: 'ADMIN' });
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
  });

  it('rejects a wrong password with 401', async () => {
    await createUser({ email: 'login@example.com' });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: 'Wrong-pass1' });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('gives the same answer for an unknown email (no user enumeration)', async () => {
    await createUser({ email: 'login@example.com' });
    const wrong = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: 'Wrong-pass1' });
    const unknown = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ghost@example.com', password: 'Wrong-pass1' });
    expect(unknown.status).toBe(401);
    expect(unknown.body.error.message).toBe(wrong.body.error.message);
  });

  it('validates the request body', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'bad' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/auth/me (protected endpoint)', () => {
  beforeEach(resetDatabase);

  it('requires a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('rejects an invalid token', async () => {
    const res = await request(app).get('/api/auth/me').set(bearer('garbage.token.value'));
    expect(res.status).toBe(401);
  });

  it('rejects an expired token with TOKEN_EXPIRED', async () => {
    const user = await createUser();
    const res = await request(app)
      .get('/api/auth/me')
      .set(bearer(tokenFor(user, -5)));
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('TOKEN_EXPIRED');
  });

  it('rejects a valid token whose user no longer exists', async () => {
    const user = await createUser();
    const token = tokenFor(user);
    await prisma.user.delete({ where: { id: user.id } });
    const res = await request(app).get('/api/auth/me').set(bearer(token));
    expect(res.status).toBe(401);
  });

  it('returns the current user for a valid token', async () => {
    const user = await createUser({ email: 'me@example.com' });
    const res = await request(app)
      .get('/api/auth/me')
      .set(bearer(tokenFor(user)));
    expect(res.status).toBe(200);
    expect(res.body.data.user).toMatchObject({ id: user.id, email: 'me@example.com' });
  });
});

describe('auth rate limiting', () => {
  it('returns 429 after too many attempts', async () => {
    const limited = createApp({ authRateLimit: { windowMs: 60_000, max: 3 } });
    let last = 0;
    for (let i = 0; i < 5; i++) {
      last = (
        await request(limited).post('/api/auth/login').send({ email: 'a@b.co', password: 'x' })
      ).status;
    }
    expect(last).toBe(429);
  });
});
