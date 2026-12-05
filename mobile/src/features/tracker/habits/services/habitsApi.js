import { apiRequest } from '../../../../shared/api/apiClient';

export function fetchHabits() {
  return apiRequest('/api/habits');
}

export function createHabit(payload) {
  return apiRequest('/api/habits', {
    method: 'POST',
    body: payload,
  });
}

export function updateHabit(id, updates) {
  return apiRequest(`/api/habits/${id}`, {
    method: 'PATCH',
    body: updates,
  });
}

export function resetDailyHabits() {
  return apiRequest('/api/habits/reset-daily', {
    method: 'POST',
  });
}

export function deleteHabit(id) {
  return apiRequest(`/api/habits/${id}`, {
    method: 'DELETE',
  });
}
