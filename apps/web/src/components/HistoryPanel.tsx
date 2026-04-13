import React, { useState, useEffect } from 'react';
import { FlagHistory } from '@crfs/shared';
import { fetchHistory } from '../api/client';

interface HistoryPanelProps {
  customerId: string;
}

export function HistoryPanel({ customerId }: HistoryPanelProps): React.ReactElement {
  const [history, setHistory] = useState<FlagHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchHistory(customerId)
      .then(setHistory)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [customerId]);

  if (loading) return <p>Loading history...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (history.length === 0) return <p>No history found.</p>;

  return (
    <ul aria-label="Flag history">
      {history.map((entry, i) => (
        <li key={i}>
          <strong>{new Date(entry.timestamp).toLocaleString()}</strong> — {entry.reason}{' '}
          <em>(by {entry.updatedBy})</em>
        </li>
      ))}
    </ul>
  );
}
