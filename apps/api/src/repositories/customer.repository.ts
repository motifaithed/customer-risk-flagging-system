import { Customer, FlagHistory, RiskStatus } from '@crfs/shared';

const customers: Customer[] = [
  { id: '1', name: 'Alice Johnson', riskStatus: 'NORMAL' },
  { id: '2', name: 'Bob Smith', riskStatus: 'NORMAL' },
  { id: '3', name: 'Carol White', riskStatus: 'HIGH_RISK' },
];

const history: FlagHistory[] = [];

function simulateDbFailure(): void {
  if (process.env.SIMULATE_DB_FAILURE === 'true') {
    throw new Error('DB_FAILURE');
  }
}

export function findAll(): Customer[] {
  simulateDbFailure();
  return customers;
}

export function findById(id: string): Customer | undefined {
  simulateDbFailure();
  return customers.find((c) => c.id === id);
}

export function updateStatus(id: string, status: RiskStatus): Customer {
  simulateDbFailure();
  const customer = customers.find((c) => c.id === id);
  if (!customer) {
    throw new Error('CUSTOMER_NOT_FOUND');
  }
  customer.riskStatus = status;
  return customer;
}

export function addHistory(entry: FlagHistory): void {
  simulateDbFailure();
  history.push(entry);
}

export function findHistory(customerId: string): FlagHistory[] {
  simulateDbFailure();
  return history.filter((h) => h.customerId === customerId);
}

// Exposed for test resets only
export function _resetForTests(): void {
  customers.length = 0;
  customers.push(
    { id: '1', name: 'Alice Johnson', riskStatus: 'NORMAL' },
    { id: '2', name: 'Bob Smith', riskStatus: 'NORMAL' },
    { id: '3', name: 'Carol White', riskStatus: 'HIGH_RISK' },
  );
  history.length = 0;
}
