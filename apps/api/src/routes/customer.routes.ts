import { Router } from 'express';
import * as controller from '../controllers/customer.controller';

const router = Router();

router.get('/customers', controller.listCustomers);
router.post('/customers/:id/flag', controller.flagCustomer);
router.get('/customers/:id/history', controller.getHistory);

export default router;
