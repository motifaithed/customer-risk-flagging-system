import React, { useState } from 'react';
import { Customer } from '@crfs/shared';
import { flagCustomer } from '../api/client';
import { FlagModal } from './FlagModal';
import { HistoryPanel } from './HistoryPanel';
import { useCustomers } from '../hooks/useCustomers';

export function CustomerList(): React.ReactElement {
  const { customers, loading, error, reload } = useCustomers();
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [historyCustomerId, setHistoryCustomerId] = useState<string | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function openModal(customer: Customer): void {
    setSelectedCustomer(customer);
    setModalError(null);
    setSuccessMessage(null);
  }

  function closeModal(): void {
    setSelectedCustomer(null);
    setModalError(null);
  }

  async function handleFlag(reason: string): Promise<void> {
    if (!selectedCustomer) return;
    setModalLoading(true);
    setModalError(null);
    try {
      const result = await flagCustomer(selectedCustomer.id, { reason, updatedBy: 'agent' });
      closeModal();
      reload();
      setSuccessMessage(
        result.updated
          ? `${selectedCustomer.name} has been flagged as High Risk.`
          : `${selectedCustomer.name} was already High Risk.`,
      );
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setModalLoading(false);
    }
  }

  if (loading) return <p>Loading customers...</p>;
  if (error) return <p role="alert">Error: {error}</p>;

  return (
    <div>
      <h1>Customer Risk Flagging System</h1>
      {successMessage && <p role="status">{successMessage}</p>}
      <table aria-label="Customer list">
        <thead>
          <tr>
            <th>Name</th>
            <th>Risk Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => (
            <tr key={customer.id}>
              <td>{customer.name}</td>
              <td>{customer.riskStatus}</td>
              <td>
                <button
                  onClick={() => openModal(customer)}
                  disabled={customer.riskStatus === 'HIGH_RISK'}
                  aria-label={`Flag ${customer.name} as high risk`}
                >
                  Flag as High Risk
                </button>
                <button
                  onClick={() =>
                    setHistoryCustomerId(
                      historyCustomerId === customer.id ? null : customer.id,
                    )
                  }
                  aria-label={`View history for ${customer.name}`}
                >
                  {historyCustomerId === customer.id ? 'Hide History' : 'View History'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {historyCustomerId && <HistoryPanel customerId={historyCustomerId} />}

      {selectedCustomer && (
        <FlagModal
          customerName={selectedCustomer.name}
          onSubmit={handleFlag}
          onClose={closeModal}
          loading={modalLoading}
          error={modalError}
        />
      )}
    </div>
  );
}
