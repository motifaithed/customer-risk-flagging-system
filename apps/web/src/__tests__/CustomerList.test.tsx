import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { CustomerList } from '../components/CustomerList';
import * as client from '../api/client';
import { Customer, FlagHistory } from '@crfs/shared';

jest.mock('../api/client');

const mockFetchCustomers = client.fetchCustomers as jest.MockedFunction<typeof client.fetchCustomers>;
const mockFlagCustomer = client.flagCustomer as jest.MockedFunction<typeof client.flagCustomer>;
const mockFetchHistory = client.fetchHistory as jest.MockedFunction<typeof client.fetchHistory>;

const customers: Customer[] = [
  { id: '1', name: 'Alice Johnson', riskStatus: 'NORMAL' },
  { id: '2', name: 'Bob Smith', riskStatus: 'HIGH_RISK' },
];

const history: FlagHistory[] = [
  { customerId: '1', timestamp: '2024-01-01T00:00:00.000Z', reason: 'Fraud', updatedBy: 'admin', newStatus: 'HIGH_RISK' },
];

beforeEach(() => {
  jest.clearAllMocks();
  mockFetchCustomers.mockResolvedValue(customers);
  mockFlagCustomer.mockResolvedValue({ updated: true, customer: { ...customers[0], riskStatus: 'HIGH_RISK' } });
  mockFetchHistory.mockResolvedValue(history);
});

describe('CustomerList', () => {
  it('shows loading state initially', () => {
    mockFetchCustomers.mockReturnValue(new Promise(() => {}));
    render(<CustomerList />);
    expect(screen.getByText('Loading customers...')).toBeInTheDocument();
  });

  it('renders customer list after loading', async () => {
    render(<CustomerList />);
    await waitFor(() => expect(screen.getByText('Alice Johnson')).toBeInTheDocument());
    expect(screen.getByText('Bob Smith')).toBeInTheDocument();
    expect(screen.getByText('NORMAL')).toBeInTheDocument();
    expect(screen.getByText('HIGH_RISK')).toBeInTheDocument();
  });

  it('shows error message when fetch fails', async () => {
    mockFetchCustomers.mockRejectedValue(new Error('Network error'));
    render(<CustomerList />);
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Network error'));
  });

  it('disables "Flag as High Risk" button for HIGH_RISK customers', async () => {
    render(<CustomerList />);
    await waitFor(() => screen.getByText('Alice Johnson'));
    const buttons = screen.getAllByLabelText(/Flag .* as high risk/i);
    expect(buttons[0]).not.toBeDisabled();
    expect(buttons[1]).toBeDisabled();
  });

  it('opens modal when Flag button is clicked', async () => {
    render(<CustomerList />);
    await waitFor(() => screen.getByText('Alice Johnson'));
    fireEvent.click(screen.getByLabelText('Flag Alice Johnson as high risk'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Flag Alice Johnson as High Risk/i)).toBeInTheDocument();
  });

  it('closes modal when Cancel is clicked', async () => {
    render(<CustomerList />);
    await waitFor(() => screen.getByText('Alice Johnson'));
    fireEvent.click(screen.getByLabelText('Flag Alice Johnson as high risk'));
    fireEvent.click(screen.getByText('Cancel'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows success message after successful flag', async () => {
    render(<CustomerList />);
    await waitFor(() => screen.getByText('Alice Johnson'));
    fireEvent.click(screen.getByLabelText('Flag Alice Johnson as high risk'));

    const textarea = screen.getByLabelText('Reason');
    await userEvent.type(textarea, 'Suspicious activity');
    fireEvent.click(screen.getByText('Submit'));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Alice Johnson has been flagged as High Risk.'));
  });

  it('shows "already High Risk" message when updated=false', async () => {
    mockFlagCustomer.mockResolvedValue({ updated: false, customer: customers[0] });
    render(<CustomerList />);
    await waitFor(() => screen.getByText('Alice Johnson'));
    fireEvent.click(screen.getByLabelText('Flag Alice Johnson as high risk'));

    const textarea = screen.getByLabelText('Reason');
    await userEvent.type(textarea, 'Suspicious activity');
    fireEvent.click(screen.getByText('Submit'));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Alice Johnson was already High Risk.'));
  });

  it('shows API error in modal on flag failure', async () => {
    mockFlagCustomer.mockRejectedValue(new Error('Server error'));
    render(<CustomerList />);
    await waitFor(() => screen.getByText('Alice Johnson'));
    fireEvent.click(screen.getByLabelText('Flag Alice Johnson as high risk'));

    const textarea = screen.getByLabelText('Reason');
    await userEvent.type(textarea, 'Test reason');
    fireEvent.click(screen.getByText('Submit'));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Server error'));
  });

  it('shows history panel when View History is clicked', async () => {
    render(<CustomerList />);
    await waitFor(() => screen.getByText('Alice Johnson'));
    fireEvent.click(screen.getByLabelText('View history for Alice Johnson'));
    await waitFor(() => expect(screen.getByLabelText('Flag history')).toBeInTheDocument());
  });

  it('hides history panel when Hide History is clicked', async () => {
    render(<CustomerList />);
    await waitFor(() => screen.getByText('Alice Johnson'));
    fireEvent.click(screen.getByLabelText('View history for Alice Johnson'));
    await waitFor(() => screen.getByLabelText('Flag history'));
    fireEvent.click(screen.getByLabelText('View history for Alice Johnson'));
    expect(screen.queryByLabelText('Flag history')).not.toBeInTheDocument();
  });

  it('shows generic error message when non-Error is thrown during flag', async () => {
    mockFlagCustomer.mockRejectedValue('string error');
    render(<CustomerList />);
    await waitFor(() => screen.getByText('Alice Johnson'));
    fireEvent.click(screen.getByLabelText('Flag Alice Johnson as high risk'));
    const textarea = screen.getByLabelText('Reason');
    await userEvent.type(textarea, 'Test reason');
    fireEvent.click(screen.getByText('Submit'));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('An error occurred'));
  });
});
