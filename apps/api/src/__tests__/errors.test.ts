import { Request, Response, NextFunction } from 'express';
import { AppError, errorHandler, notFoundError, validationError, dbError } from '../middleware/errors';

function mockRes(): Response {
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  } as unknown as Response;
  return res;
}

const mockReq = {} as Request;
const mockNext = jest.fn() as NextFunction;

describe('AppError', () => {
  it('creates an AppError with correct properties', () => {
    const err = new AppError('test message', 'TEST_CODE', 422);
    expect(err.message).toBe('test message');
    expect(err.code).toBe('TEST_CODE');
    expect(err.statusCode).toBe(422);
    expect(err.name).toBe('AppError');
    expect(err).toBeInstanceOf(Error);
  });
});

describe('error factory helpers', () => {
  it('notFoundError returns 404 AppError', () => {
    const err = notFoundError();
    expect(err.statusCode).toBe(404);
    expect(err.code).toBe('CUSTOMER_NOT_FOUND');
  });

  it('validationError returns 400 AppError', () => {
    const err = validationError('bad input');
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe('bad input');
  });

  it('dbError returns 500 AppError', () => {
    const err = dbError();
    expect(err.statusCode).toBe(500);
    expect(err.code).toBe('DB_ERROR');
  });
});

describe('errorHandler middleware', () => {
  it('handles AppError with correct status and body', () => {
    const res = mockRes();
    const err = new AppError('Not found', 'CUSTOMER_NOT_FOUND', 404);
    errorHandler(err, mockReq, res, mockNext);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Not found', code: 'CUSTOMER_NOT_FOUND' });
  });

  it('handles unknown errors with 500 INTERNAL_ERROR', () => {
    const res = mockRes();
    const err = new Error('something unexpected');
    errorHandler(err, mockReq, res, mockNext);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: 'Internal server error', code: 'INTERNAL_ERROR' });
  });
});
