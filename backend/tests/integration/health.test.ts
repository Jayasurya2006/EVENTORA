import request from 'supertest';
import { createApp } from '../../src/app';

describe('GET /api/health', () => {
  it('reports the service as healthy with a consistent envelope', async () => {
    const res = await request(createApp()).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ success: true, data: { status: 'ok' } });
    expect(typeof res.body.data.uptime).toBe('number');
  });

  it('returns a JSON 404 envelope for unknown routes', async () => {
    const res = await request(createApp()).get('/api/nope');

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ success: false, error: { code: 'NOT_FOUND' } });
  });
});
