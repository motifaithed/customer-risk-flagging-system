import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  constructor(
    public readonly message: string,
    public readonly code: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function notFoundError(): AppError {
  return new AppError('Customer not found', 'CUSTOMER_NOT_FOUND', 404);
}

export function validationError(message: string): AppError {
  return new AppError(message, 'VALIDATION_ERROR', 400);
}

export function dbError(): AppError {
  return new AppError('Database error', 'DB_ERROR', 500);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message, code: err.code });
    return;
  }
  res.status(500).json({ message: 'Internal server error', code: 'INTERNAL_ERROR' });
}
