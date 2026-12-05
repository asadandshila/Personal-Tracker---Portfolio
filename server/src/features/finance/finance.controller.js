import { validateCreateFinance, validateUpdateFinance } from './finance.validator.js';

export function createFinanceController(financeService) {
  return {
    async listTransactions(_req, res, next) {
      try {
        const result = await financeService.listTransactions();
        res.json(result);
      } catch (error) {
        next(error);
      }
    },

    async createTransaction(req, res, next) {
      try {
        const payload = validateCreateFinance(req.body);
        const result = await financeService.createTransaction(payload);
        res.status(201).json(result);
      } catch (error) {
        next(error);
      }
    },

    async updateTransaction(req, res, next) {
      try {
        const updates = validateUpdateFinance(req.body);
        const result = await financeService.updateTransaction(req.params.id, updates);
        res.json(result);
      } catch (error) {
        next(error);
      }
    },

    async deleteTransaction(req, res, next) {
      try {
        const result = await financeService.deleteTransaction(req.params.id);
        res.json(result);
      } catch (error) {
        next(error);
      }
    },
  };
}
