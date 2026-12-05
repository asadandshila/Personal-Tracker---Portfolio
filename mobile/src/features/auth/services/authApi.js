import { apiRequest } from '../../../shared/api/apiClient';

export function loginWithEnvPassword(password, baseUrlOverride) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: { password },
    skipAuth: true,
    baseUrlOverride,
  });
}

export function verifySessionToken() {
  return apiRequest('/api/auth/verify');
}
