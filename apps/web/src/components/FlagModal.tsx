import React, { useState } from 'react';
import xss from 'xss';

interface FlagModalProps {
  customerName: string;
  onSubmit: (reason: string) => void;
  onClose: () => void;
  loading: boolean;
  error: string | null;
}

function containsHtml(value: string): boolean {
  const sanitized = xss(value, { whiteList: {}, stripIgnoreTag: true, stripIgnoreTagBody: ['script', 'style'] });
  return sanitized.trim() !== value.trim();
}

export function FlagModal({ customerName, onSubmit, onClose, loading, error }: FlagModalProps): React.ReactElement {
  const [reason, setReason] = useState('');

  const hasHtml = containsHtml(reason);
  const isInvalid = reason.trim().length === 0 || reason.length > 200 || hasHtml;

  function handleSubmit(e: React.FormEvent): void {
    e.preventDefault();
    if (!isInvalid) {
      onSubmit(reason.trim());
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <h2 id="modal-title">Flag {customerName} as High Risk</h2>
      <form onSubmit={handleSubmit}>
        <label htmlFor="reason-input">Reason</label>
        <textarea
          id="reason-input"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          disabled={loading}
          aria-describedby="reason-hint"
        />
        <p id="reason-hint">{reason.length}/200 characters</p>
        {hasHtml && <p role="alert">Reason must not contain HTML</p>}
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={isInvalid || loading}>
          {loading ? 'Submitting...' : 'Submit'}
        </button>
        <button type="button" onClick={onClose} disabled={loading}>
          Cancel
        </button>
      </form>
    </div>
  );
}
