import { apiRequest } from '../../../shared/api/apiClient';

export function loginWithEnvPassword(password) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: { password },
    skipAuth: true,
  });
}

export function verifySessionToken() {
  return apiRequest('/api/auth/verify');
}
