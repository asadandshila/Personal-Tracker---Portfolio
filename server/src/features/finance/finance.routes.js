import { Router } from 'express';
import { createFinanceController } from './finance.controller.js';
import { FinanceTransaction } from './finance.model.js';
import { createFinanceService } from './finance.service.js';

export function createFinanceRoutes(FinanceModel = FinanceTransaction) {
  const router = Router();
  const service = createFinanceService(FinanceModel);
  const controller = createFinanceController(service);

  router.get('/', controller.listTransactions);
  router.post('/', controller.createTransaction);
  router.patch('/:id', controller.updateTransaction);
  router.delete('/:id', controller.deleteTransaction);

  return router;
}
