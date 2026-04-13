import { Request, Response, NextFunction } from 'express';
import * as service from '../services/customer.service';

export function listCustomers(req: Request, res: Response, next: NextFunction): void {
  try {
    const customers = service.listCustomers();
    res.json(customers);
  } catch (err) {
    next(err);
  }
}

export function flagCustomer(req: Request, res: Response, next: NextFunction): void {
  try {
    const { id } = req.params;
    const result = service.flagCustomer(id, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export function getHistory(req: Request, res: Response, next: NextFunction): void {
  try {
    const { id } = req.params;
    const history = service.getHistory(id);
    res.json(history);
  } catch (err) {
    next(err);
  }
}
