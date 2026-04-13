import { useState, useEffect, useCallback } from 'react';
import { Customer } from '@crfs/shared';
import { fetchCustomers } from '../api/client';

interface UseCustomersResult {
  customers: Customer[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useCustomers(): UseCustomersResult {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchCustomers()
      .then(setCustomers)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { customers, loading, error, reload: load };
}
