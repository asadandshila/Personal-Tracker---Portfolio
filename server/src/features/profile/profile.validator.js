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

  return {
    name,
    bio,
    addresses,
    education,
  };
}
