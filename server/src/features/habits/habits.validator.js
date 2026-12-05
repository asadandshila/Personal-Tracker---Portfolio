import { AppError } from '../../shared/errors/AppError.js';
import { requireNonEmptyString } from '../../shared/utils/validation.js';

export function validateCreateHabit(body) {
  const taskName = requireNonEmptyString(body?.taskName, 'taskName');
  const time = requireNonEmptyString(body?.time, 'time');
  const checked = typeof body?.checked === 'boolean' ? body.checked : false;

  return { taskName, time, checked };
}

export function validateUpdateHabit(body) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Request body must be an object.', 400);
  }

  const updates = {};
  if (body.taskName !== undefined) {
    updates.taskName = requireNonEmptyString(body.taskName, 'taskName');
  }
  if (body.time !== undefined) {
    updates.time = requireNonEmptyString(body.time, 'time');
  }
  if (body.checked !== undefined) {
    if (typeof body.checked !== 'boolean') {
      throw new AppError('checked must be a boolean.', 400);
    }
    updates.checked = body.checked;
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError('At least one field (taskName, time, checked) must be provided.', 400);
  }

  return updates;
}
