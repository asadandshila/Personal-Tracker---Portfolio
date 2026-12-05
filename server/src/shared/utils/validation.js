import crypto from 'node:crypto';
import { AppError } from '../errors/AppError.js';

export function requireNonEmptyString(value, fieldName) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError(`${fieldName} is required and must be a non-empty string.`, 400);
  }
  return value.trim();
}

export function optionalString(value, defaultValue = '') {
  if (value === undefined || value === null) {
    return defaultValue;
  }
  if (typeof value !== 'string') {
    throw new AppError('Expected a string value.', 400);
  }
  return value.trim();
}

export function requireFiniteNumber(value, fieldName) {
  const num = Number(value);
  if (value === '' || value === null || value === undefined || !Number.isFinite(num)) {
    throw new AppError(`${fieldName} must be a valid finite number.`, 400);
  }
  return num;
}

export function normalizeDynamicFieldList(items, fieldName) {
  if (!Array.isArray(items)) {
    throw new AppError(`${fieldName} must be an array.`, 400);
  }

  return items.map((item, index) => {
    if (!item || typeof item !== 'object') {
      throw new AppError(`${fieldName}[${index}] must be an object with label and text.`, 400);
    }
    const label = requireNonEmptyString(item.label, `${fieldName}[${index}].label`);
    const text = requireNonEmptyString(item.text, `${fieldName}[${index}].text`);
    const id =
      typeof item.id === 'string' && item.id.trim().length > 0
        ? item.id.trim()
        : crypto.randomUUID();

    return { id, label, text };
  });
}
