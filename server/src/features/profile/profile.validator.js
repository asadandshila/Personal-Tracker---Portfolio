import { AppError } from '../../shared/errors/AppError.js';
import {
  normalizeDynamicFieldList,
  optionalString,
  requireNonEmptyString,
} from '../../shared/utils/validation.js';

export function validateProfileUpdate(body) {
  const name = requireNonEmptyString(body?.name, 'name');
  const bio = optionalString(body?.bio, '');
  const addresses = normalizeDynamicFieldList(body?.addresses ?? [], 'addresses');
  const education = normalizeDynamicFieldList(body?.education ?? [], 'education');

  const payload = {
    name,
    bio,
    addresses,
    education,
  };

  if (body?.avatarUrl !== undefined) {
    payload.avatarUrl = optionalString(body.avatarUrl, '');
  }

  return payload;
}

export function validateAvatarUpload(body) {
  const image = typeof body?.image === 'string' ? body.image.trim() : '';
  if (!image || !image.startsWith('data:image/')) {
    throw new AppError('image must be a valid base64 data:image/* payload.', 400);
  }
  return image;
}
