import * as repo from '../repositories/customer.repository';

beforeEach(() => {
  repo._resetForTests();
  delete process.env.SIMULATE_DB_FAILURE;
});

describe('customer repository', () => {
  it('findAll returns all customers', () => {
    const customers = repo.findAll();
    expect(customers).toHaveLength(3);
  });

  it('findById returns the correct customer', () => {
    const customer = repo.findById('1');
    expect(customer).toBeDefined();
    expect(customer?.name).toBe('Alice Johnson');
  });

  it('findById returns undefined for unknown id', () => {
    const customer = repo.findById('999');
    expect(customer).toBeUndefined();
  });

  it('updateStatus throws for unknown customer', () => {
    expect(() => repo.updateStatus('999', 'HIGH_RISK')).toThrow('CUSTOMER_NOT_FOUND');
  });

  it('addHistory and findHistory work correctly', () => {
    repo.addHistory({
      customerId: '1',
      timestamp: new Date().toISOString(),
      reason: 'Test',
      updatedBy: 'admin',
      newStatus: 'HIGH_RISK',
    });
    const history = repo.findHistory('1');
    expect(history).toHaveLength(1);
    expect(history[0].reason).toBe('Test');
  });

  it('findHistory returns empty array for customer with no history', () => {
    const history = repo.findHistory('2');
    expect(history).toHaveLength(0);
  });

  it('simulateDbFailure throws on all operations', () => {
    process.env.SIMULATE_DB_FAILURE = 'true';
    expect(() => repo.findAll()).toThrow('DB_FAILURE');
    expect(() => repo.findById('1')).toThrow('DB_FAILURE');
    expect(() => repo.updateStatus('1', 'HIGH_RISK')).toThrow('DB_FAILURE');
    expect(() => repo.addHistory({ customerId: '1', timestamp: '', reason: '', updatedBy: '', newStatus: 'HIGH_RISK' })).toThrow('DB_FAILURE');
    expect(() => repo.findHistory('1')).toThrow('DB_FAILURE');
  });
});
