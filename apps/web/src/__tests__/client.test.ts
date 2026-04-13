import { fetchCustomers, flagCustomer, fetchHistory } from '../api/client';

const originalFetch = global.fetch;

function mockFetch(status: number, body: unknown): void {
  global.fetch = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    json: jest.fn().mockResolvedValue(body),
  } as unknown as Response);
}

afterEach(() => {
  global.fetch = originalFetch;
  jest.restoreAllMocks();
});

describe('fetchCustomers', () => {
  it('returns customers on success', async () => {
    const data = [{ id: '1', name: 'Alice', riskStatus: 'NORMAL' }];
    mockFetch(200, data);
    const result = await fetchCustomers();
    expect(result).toEqual(data);
  });

  it('throws on non-ok response', async () => {
    mockFetch(500, { message: 'DB error', code: 'DB_ERROR' });
    await expect(fetchCustomers()).rejects.toThrow('DB error');
  });

  it('throws with Unknown error when body has no message', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: jest.fn().mockRejectedValue(new Error('parse fail')),
    } as unknown as Response);
    await expect(fetchCustomers()).rejects.toThrow('Unknown error');
  });

  it('throws with Unknown error when body.message is undefined', async () => {
    mockFetch(500, { code: 'SOME_ERROR' }); // no message field
    await expect(fetchCustomers()).rejects.toThrow('Unknown error');
  });
});

describe('flagCustomer', () => {
  it('posts and returns flag response on success', async () => {
    const data = { updated: true, customer: { id: '1', name: 'Alice', riskStatus: 'HIGH_RISK' } };
    mockFetch(200, data);
    const result = await flagCustomer('1', { reason: 'Fraud', updatedBy: 'admin' });
    expect(result).toEqual(data);
    expect(global.fetch).toHaveBeenCalledWith('/api/customers/1/flag', expect.objectContaining({ method: 'POST' }));
  });

  it('throws on non-ok response', async () => {
    mockFetch(404, { message: 'Customer not found', code: 'CUSTOMER_NOT_FOUND' });
    await expect(flagCustomer('99', { reason: 'test', updatedBy: 'admin' })).rejects.toThrow('Customer not found');
  });
});

describe('fetchHistory', () => {
  it('returns history on success', async () => {
    const data = [{ customerId: '1', timestamp: '', reason: 'r', updatedBy: 'a', newStatus: 'HIGH_RISK' }];
    mockFetch(200, data);
    const result = await fetchHistory('1');
    expect(result).toEqual(data);
  });

  it('throws on non-ok response', async () => {
    mockFetch(404, { message: 'Customer not found', code: 'CUSTOMER_NOT_FOUND' });
    await expect(fetchHistory('99')).rejects.toThrow('Customer not found');
  });
});
