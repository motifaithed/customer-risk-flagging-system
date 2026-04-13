import xss from 'xss';
import { Customer, FlagHistory, FlagResponse, FlagRequest } from '@crfs/shared';
import * as repo from '../repositories/customer.repository';
import { notFoundError, validationError, dbError } from '../middleware/errors';

export function listCustomers(): Customer[] {
  try {
    return repo.findAll();
  } catch (err) {
    throw dbError();
  }
}

export function flagCustomer(id: string, request: FlagRequest): FlagResponse {
  const { reason, updatedBy } = request;

  const sanitizedReason = xss(reason, { whiteList: {}, stripIgnoreTag: true, stripIgnoreTagBody: ['script', 'style'] });
  if (!sanitizedReason || sanitizedReason.trim().length === 0) {
    throw validationError('reason is required');
  }
  if (sanitizedReason.length > 200) {
    throw validationError('reason must be 200 characters or fewer');
  }

  let customer: Customer | undefined;
  try {
    customer = repo.findById(id);
  } catch {
    throw dbError();
  }

  if (!customer) {
    throw notFoundError();
  }

  if (customer.riskStatus === 'HIGH_RISK') {
    return { updated: false, customer };
  }

  try {
    const updated = repo.updateStatus(id, 'HIGH_RISK');
    const entry: FlagHistory = {
      customerId: id,
      timestamp: new Date().toISOString(),
      reason: sanitizedReason.trim(),
      updatedBy,
      newStatus: 'HIGH_RISK',
    };
    repo.addHistory(entry);
    return { updated: true, customer: updated };
  } catch {
    throw dbError();
  }
}

export function getHistory(customerId: string): FlagHistory[] {
  let customer: Customer | undefined;
  try {
    customer = repo.findById(customerId);
  } catch {
    throw dbError();
  }

  if (!customer) {
    throw notFoundError();
  }

  try {
    return repo.findHistory(customerId);
  } catch {
    throw dbError();
  }
}
