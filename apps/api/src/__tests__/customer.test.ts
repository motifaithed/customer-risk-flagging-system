import request from 'supertest';
import app from '../app';
import { _resetForTests } from '../repositories/customer.repository';

beforeEach(() => {
  _resetForTests();
  delete process.env.SIMULATE_DB_FAILURE;
});

afterEach(() => {
  delete process.env.SIMULATE_DB_FAILURE;
});

// ─── GET /api/customers ───────────────────────────────────────────────────────

describe('GET /api/customers', () => {
  it('returns the list of customers', async () => {
    const res = await request(app).get('/api/customers');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(3);
    expect(res.body[0]).toMatchObject({ id: '1', name: 'Alice Johnson', riskStatus: 'NORMAL' });
  });

  it('returns 500 on DB failure', async () => {
    process.env.SIMULATE_DB_FAILURE = 'true';
    const res = await request(app).get('/api/customers');
    expect(res.status).toBe(500);
    expect(res.body).toMatchObject({ code: 'DB_ERROR' });
  });
});

// ─── POST /api/customers/:id/flag ─────────────────────────────────────────────

describe('POST /api/customers/:id/flag', () => {
  it('flags a NORMAL customer as HIGH_RISK', async () => {
    const res = await request(app)
      .post('/api/customers/1/flag')
      .send({ reason: 'Suspicious activity', updatedBy: 'admin' });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ updated: true, customer: { id: '1', riskStatus: 'HIGH_RISK' } });
  });

  it('returns updated=false for already HIGH_RISK customer (idempotency)', async () => {
    const res = await request(app)
      .post('/api/customers/3/flag')
      .send({ reason: 'Already flagged', updatedBy: 'admin' });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ updated: false, customer: { id: '3', riskStatus: 'HIGH_RISK' } });
  });

  it('does NOT create a history entry for already HIGH_RISK (idempotency)', async () => {
    await request(app)
      .post('/api/customers/3/flag')
      .send({ reason: 'Already flagged', updatedBy: 'admin' });

    const histRes = await request(app).get('/api/customers/3/history');
    expect(histRes.body).toHaveLength(0);
  });

  it('returns 404 for unknown customer', async () => {
    const res = await request(app)
      .post('/api/customers/999/flag')
      .send({ reason: 'Test', updatedBy: 'admin' });

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ code: 'CUSTOMER_NOT_FOUND' });
  });

  it('returns 400 when reason is missing', async () => {
    const res = await request(app)
      .post('/api/customers/1/flag')
      .send({ updatedBy: 'admin' });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 when reason is empty string', async () => {
    const res = await request(app)
      .post('/api/customers/1/flag')
      .send({ reason: '', updatedBy: 'admin' });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 400 when reason exceeds 200 characters', async () => {
    const res = await request(app)
      .post('/api/customers/1/flag')
      .send({ reason: 'a'.repeat(201), updatedBy: 'admin' });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('strips HTML injection from reason', async () => {
    const res = await request(app)
      .post('/api/customers/1/flag')
      .send({ reason: '<script>alert("xss")</script>legit reason', updatedBy: 'admin' });

    expect(res.status).toBe(200);
    const histRes = await request(app).get('/api/customers/1/history');
    expect(histRes.body[0].reason).not.toContain('<script>');
    expect(histRes.body[0].reason).toBe('legit reason');
  });

  it('returns 400 when reason is only HTML (stripped to empty)', async () => {
    const res = await request(app)
      .post('/api/customers/1/flag')
      .send({ reason: '<script>alert("xss")</script>', updatedBy: 'admin' });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns 500 on DB failure during lookup', async () => {
    process.env.SIMULATE_DB_FAILURE = 'true';
    const res = await request(app)
      .post('/api/customers/1/flag')
      .send({ reason: 'Test', updatedBy: 'admin' });

    expect(res.status).toBe(500);
    expect(res.body).toMatchObject({ code: 'DB_ERROR' });
  });
});

// ─── GET /api/customers/:id/history ──────────────────────────────────────────

describe('GET /api/customers/:id/history', () => {
  it('returns empty history for a customer with no flags', async () => {
    const res = await request(app).get('/api/customers/1/history');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(0);
  });

  it('returns history after flagging', async () => {
    await request(app)
      .post('/api/customers/1/flag')
      .send({ reason: 'Fraud suspicion', updatedBy: 'admin' });

    const res = await request(app).get('/api/customers/1/history');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({
      customerId: '1',
      reason: 'Fraud suspicion',
      updatedBy: 'admin',
      newStatus: 'HIGH_RISK',
    });
    expect(res.body[0].timestamp).toBeDefined();
  });

  it('returns 404 for unknown customer history', async () => {
    const res = await request(app).get('/api/customers/999/history');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ code: 'CUSTOMER_NOT_FOUND' });
  });

  it('returns 500 on DB failure', async () => {
    process.env.SIMULATE_DB_FAILURE = 'true';
    const res = await request(app).get('/api/customers/1/history');
    expect(res.status).toBe(500);
    expect(res.body).toMatchObject({ code: 'DB_ERROR' });
  });
});
