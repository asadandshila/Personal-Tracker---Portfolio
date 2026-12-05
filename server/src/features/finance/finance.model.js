import mongoose from 'mongoose';
import { defaultSchemaOptions } from '../../shared/db/schemaOptions.js';

const financeTransactionSchema = new mongoose.Schema(
  {
    purpose: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    type: {
      type: String,
      required: true,
      enum: ['IN', 'OUT'],
      uppercase: true,
      trim: true,
    },
    profitLossAmount: {
      type: Number,
      required: true,
    },
  },
  defaultSchemaOptions,
);

export const FinanceTransaction =
  mongoose.models.FinanceTransaction ||
  mongoose.model('FinanceTransaction', financeTransactionSchema);
