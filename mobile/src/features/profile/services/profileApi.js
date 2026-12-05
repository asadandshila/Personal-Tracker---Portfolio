import { apiRequest } from '../../../shared/api/apiClient';

export function fetchProfile() {
  return apiRequest('/api/profile');
}

export function saveProfile(payload) {
  return apiRequest('/api/profile', {
    method: 'PUT',
    body: payload,
  });
}
