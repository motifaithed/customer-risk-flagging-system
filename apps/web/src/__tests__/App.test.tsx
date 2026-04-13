import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '../App';
import * as client from '../api/client';
import { Customer } from '@crfs/shared';

jest.mock('../api/client');
const mockFetchCustomers = client.fetchCustomers as jest.MockedFunction<typeof client.fetchCustomers>;

const customers: Customer[] = [{ id: '1', name: 'Alice Johnson', riskStatus: 'NORMAL' }];

beforeEach(() => {
  jest.clearAllMocks();
  mockFetchCustomers.mockResolvedValue(customers);
});

describe('App', () => {
  it('renders the CustomerList', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Alice Johnson')).toBeInTheDocument());
  });
});
