import { Customer, FlagHistory, FlagRequest, FlagResponse } from '@crfs/shared';

const BASE_URL = '/api';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: 'Unknown error', code: 'UNKNOWN' }));
    throw new Error(body.message ?? 'Unknown error');
  }
  return res.json() as Promise<T>;
}

export async function fetchCustomers(): Promise<Customer[]> {
  const res = await fetch(`${BASE_URL}/customers`);
  return handleResponse<Customer[]>(res);
}

export async function flagCustomer(id: string, payload: FlagRequest): Promise<FlagResponse> {
  const res = await fetch(`${BASE_URL}/customers/${id}/flag`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<FlagResponse>(res);
}

export async function fetchHistory(id: string): Promise<FlagHistory[]> {
  const res = await fetch(`${BASE_URL}/customers/${id}/history`);
  return handleResponse<FlagHistory[]>(res);
}
