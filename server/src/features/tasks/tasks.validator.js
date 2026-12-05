import { AppError } from '../../shared/errors/AppError.js';
import { requireNonEmptyString } from '../../shared/utils/validation.js';

function validateIsoDateTime(value) {
  const raw = requireNonEmptyString(value, 'dateTime');
  const parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) {
    throw new AppError('dateTime must be a valid date-time string.', 400);
  }
  return new Date(parsed).toISOString();
}

export function validateCreateTask(body) {
  const name = requireNonEmptyString(body?.name, 'name');
  const checked = typeof body?.checked === 'boolean' ? body.checked : false;
  const dateTime = body?.dateTime
    ? validateIsoDateTime(body.dateTime)
    : new Date().toISOString();

  return { name, checked, dateTime };
}

export function validateUpdateTask(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Request body must be an object.', 400);
  }

  const updates = {};
  if (body.name !== undefined) {
    updates.name = requireNonEmptyString(body.name, 'name');
  }
  if (body.checked !== undefined) {
    if (typeof body.checked !== 'boolean') {
      throw new AppError('checked must be a boolean.', 400);
    }
    updates.checked = body.checked;
  }
  if (body.dateTime !== undefined) {
    updates.dateTime = validateIsoDateTime(body.dateTime);
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError('At least one field (name, checked, dateTime) must be provided.', 400);
  }

  return updates;
}
