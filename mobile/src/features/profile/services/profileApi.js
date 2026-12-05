import { apiRequest } from '../../../shared/api/apiClient';

export function fetchProfile() {
  return apiRequest('/api/profile', { skipUnauthorizedRedirect: true });
}

export function saveProfile(payload) {
  return apiRequest('/api/profile', {
    method: 'PUT',
    body: payload,
  });
}

export function uploadProfileAvatar(image) {
  return apiRequest('/api/profile/avatar', {
    method: 'POST',
    body: { image },
  });
}

export function deleteProfileAvatar() {
  return apiRequest('/api/profile/avatar', {
    method: 'DELETE',
  });
}
