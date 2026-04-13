import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { HistoryPanel } from '../components/HistoryPanel';
import * as client from '../api/client';
import { FlagHistory } from '@crfs/shared';

jest.mock('../api/client');
const mockFetchHistory = client.fetchHistory as jest.MockedFunction<typeof client.fetchHistory>;

const history: FlagHistory[] = [
  { customerId: '1', timestamp: '2024-06-01T12:00:00.000Z', reason: 'Fraud', updatedBy: 'admin', newStatus: 'HIGH_RISK' },
];

beforeEach(() => {
  jest.clearAllMocks();
});

describe('HistoryPanel', () => {
  it('shows loading state initially', () => {
    mockFetchHistory.mockReturnValue(new Promise(() => {}));
    render(<HistoryPanel customerId="1" />);
    expect(screen.getByText('Loading history...')).toBeInTheDocument();
  });

  it('renders history entries', async () => {
    mockFetchHistory.mockResolvedValue(history);
    render(<HistoryPanel customerId="1" />);
    await waitFor(() => expect(screen.getByLabelText('Flag history')).toBeInTheDocument());
    expect(screen.getByText(/Fraud/)).toBeInTheDocument();
    expect(screen.getByText(/admin/)).toBeInTheDocument();
  });

  it('shows empty message when no history', async () => {
    mockFetchHistory.mockResolvedValue([]);
    render(<HistoryPanel customerId="1" />);
    await waitFor(() => expect(screen.getByText('No history found.')).toBeInTheDocument());
  });

  it('shows error when fetch fails', async () => {
    mockFetchHistory.mockRejectedValue(new Error('Failed to load'));
    render(<HistoryPanel customerId="1" />);
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Failed to load'));
  });
});
