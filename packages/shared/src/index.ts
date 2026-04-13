export type RiskStatus = 'NORMAL' | 'HIGH_RISK';

export interface Customer {
  id: string;
  name: string;
  riskStatus: RiskStatus;
}

export interface FlagHistory {
  customerId: string;
  timestamp: string;
  reason: string;
  updatedBy: string;
  newStatus: 'HIGH_RISK';
}

export interface FlagRequest {
  reason: string;
  updatedBy: string;
}

export interface FlagResponse {
  updated: boolean;
  customer: Customer;
}

export interface ApiError {
  message: string;
  code: string;
}
