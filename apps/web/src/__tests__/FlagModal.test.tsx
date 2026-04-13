import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { FlagModal } from '../components/FlagModal';

const onSubmit = jest.fn();
const onClose = jest.fn();

function renderModal(overrides?: { loading?: boolean; error?: string | null }): void {
  render(
    <FlagModal
      customerName="Alice Johnson"
      onSubmit={onSubmit}
      onClose={onClose}
      loading={overrides?.loading ?? false}
      error={overrides?.error ?? null}
    />,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('FlagModal', () => {
  it('renders the modal with customer name', () => {
    renderModal();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Flag Alice Johnson as High Risk/i)).toBeInTheDocument();
  });

  it('submit button is disabled when reason is empty', () => {
    renderModal();
    expect(screen.getByText('Submit')).toBeDisabled();
  });

  it('submit button is enabled with valid reason', async () => {
    renderModal();
    await userEvent.type(screen.getByLabelText('Reason'), 'Valid reason');
    expect(screen.getByText('Submit')).not.toBeDisabled();
  });

  it('submit button is disabled when reason exceeds 200 chars', async () => {
    renderModal();
    await userEvent.type(screen.getByLabelText('Reason'), 'a'.repeat(201));
    expect(screen.getByText('Submit')).toBeDisabled();
  });

  it('shows HTML validation warning when reason contains HTML', async () => {
    renderModal();
    await userEvent.type(screen.getByLabelText('Reason'), '<b>bold</b>');
    expect(screen.getByRole('alert')).toHaveTextContent('Reason must not contain HTML');
    expect(screen.getByText('Submit')).toBeDisabled();
  });

  it('calls onSubmit with trimmed reason on form submit', async () => {
    renderModal();
    await userEvent.type(screen.getByLabelText('Reason'), '  Fraud suspicion  ');
    fireEvent.click(screen.getByText('Submit'));
    expect(onSubmit).toHaveBeenCalledWith('Fraud suspicion');
  });

  it('calls onClose when Cancel is clicked', () => {
    renderModal();
    fireEvent.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalled();
  });

  it('shows loading state and disables buttons', () => {
    renderModal({ loading: true });
    expect(screen.getByText('Submitting...')).toBeDisabled();
    expect(screen.getByText('Cancel')).toBeDisabled();
  });

  it('displays API error message', () => {
    renderModal({ error: 'Customer not found' });
    expect(screen.getByRole('alert')).toHaveTextContent('Customer not found');
  });

  it('does not call onSubmit when reason is invalid and form is submitted', async () => {
    renderModal();
    const form = screen.getByRole('dialog').querySelector('form')!;
    fireEvent.submit(form);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows character count', async () => {
    renderModal();
    await userEvent.type(screen.getByLabelText('Reason'), 'hello');
    expect(screen.getByText('5/200 characters')).toBeInTheDocument();
  });
});
