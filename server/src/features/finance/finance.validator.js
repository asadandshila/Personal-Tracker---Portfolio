import { AppError } from '../../shared/errors/AppError.js';
import { requireFiniteNumber, requireNonEmptyString } from '../../shared/utils/validation.js';

function validateTransactionType(type) {
  const normalized = typeof type === 'string' ? type.trim().toUpperCase() : '';
  if (normalized !== 'IN' && normalized !== 'OUT') {
    throw new AppError('type must be either "IN" or "OUT".', 400);
  }
  return normalized;
}

export function validateCreateFinance(body) {
  const purpose = requireNonEmptyString(body?.purpose, 'purpose');
  const amount = requireFiniteNumber(body?.amount, 'amount');
  if (amount < 0) {
    throw new AppError('amount must be greater than or equal to 0.', 400);
  }
  const type = validateTransactionType(body?.type);
  const profitLossAmount =
    body?.profitLossAmount !== undefined && body?.profitLossAmount !== ''
      ? requireFiniteNumber(body.profitLossAmount, 'profitLossAmount')
      : type === 'IN'
        ? amount
        : -amount;

  return { purpose, amount, type, profitLossAmount };
}

export function validateUpdateFinance(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Request body must be an object.', 400);
  }

  const updates = {};
  if (body.purpose !== undefined) {
    updates.purpose = requireNonEmptyString(body.purpose, 'purpose');
  }
  if (body.amount !== undefined) {
    const amount = requireFiniteNumber(body.amount, 'amount');
    if (amount < 0) {
      throw new AppError('amount must be greater than or equal to 0.', 400);
    }
    updates.amount = amount;
  }
  if (body.type !== undefined) {
    updates.type = validateTransactionType(body.type);
  }
  if (body.profitLossAmount !== undefined) {
    updates.profitLossAmount = requireFiniteNumber(body.profitLossAmount, 'profitLossAmount');
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError(
      'At least one field (purpose, amount, type, profitLossAmount) must be provided.',
      400,
    );
  }

  return updates;
}
