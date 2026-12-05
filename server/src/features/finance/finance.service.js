import { AppError } from '../../shared/errors/AppError.js';
import { FinanceTransaction } from './finance.model.js';

function summarizeTransactions(transactions) {
  let totalIn = 0;
  let totalOut = 0;
  let totalProfitLoss = 0;

  for (const item of transactions) {
    if (item.type === 'IN') {
      totalIn += item.amount;
    } else {
      totalOut += item.amount;
    }
    totalProfitLoss += item.profitLossAmount;
  }

  return {
    totalIn,
    totalOut,
    netCashflow: totalIn - totalOut,
    totalProfitLoss,
  };
}

export function createFinanceService(FinanceModel = FinanceTransaction) {
  return {
    async listTransactions() {
      const transactions = await FinanceModel.find({}).sort({ createdAt: -1 });
      return {
        transactions,
        summary: summarizeTransactions(transactions),
      };
    },

    async createTransaction({ purpose, amount, type, profitLossAmount }) {
      const transaction = await FinanceModel.create({
        purpose,
        amount,
        type,
        profitLossAmount,
      });
      const all = await FinanceModel.find({}).sort({ createdAt: -1 });

      return {
        transaction,
        summary: summarizeTransactions(all),
      };
    },

    async updateTransaction(id, updates) {
      const transaction = await FinanceModel.findByIdAndUpdate(
        id,
        { $set: updates },
        { new: true, runValidators: true },
      );

      if (!transaction) {
        throw new AppError(`Transaction not found: ${id}`, 404);
      }

      const all = await FinanceModel.find({}).sort({ createdAt: -1 });
      return {
        transaction,
        summary: summarizeTransactions(all),
      };
    },

    async deleteTransaction(id) {
      const deleted = await FinanceModel.findByIdAndDelete(id);
      if (!deleted) {
        throw new AppError(`Transaction not found: ${id}`, 404);
      }

      const all = await FinanceModel.find({}).sort({ createdAt: -1 });
      return {
        summary: summarizeTransactions(all),
      };
    },
  };
}
