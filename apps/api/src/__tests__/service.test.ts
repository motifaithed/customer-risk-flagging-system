import * as repo from '../repositories/customer.repository';
import { flagCustomer, getHistory } from '../services/customer.service';

beforeEach(() => {
  repo._resetForTests();
  jest.restoreAllMocks();
});

describe('flagCustomer service - DB failure during update', () => {
  it('throws dbError when updateStatus throws', () => {
    jest.spyOn(repo, 'findById').mockReturnValue({ id: '1', name: 'Alice', riskStatus: 'NORMAL' });
    jest.spyOn(repo, 'updateStatus').mockImplementation(() => { throw new Error('DB_FAILURE'); });

    expect(() => flagCustomer('1', { reason: 'fraud', updatedBy: 'admin' })).toThrow('Database error');
  });
});

describe('getHistory service - DB failure during findHistory', () => {
  it('throws dbError when findHistory throws', () => {
    jest.spyOn(repo, 'findById').mockReturnValue({ id: '1', name: 'Alice', riskStatus: 'NORMAL' });
    jest.spyOn(repo, 'findHistory').mockImplementation(() => { throw new Error('DB_FAILURE'); });

    expect(() => getHistory('1')).toThrow('Database error');
  });
});
