import { apiRequest } from '../../../../shared/api/apiClient';

export function fetchTasks(sortOrder = 'asc') {
  return apiRequest(`/api/tasks?sort=${sortOrder}`);
}

export function createTask(payload) {
  return apiRequest('/api/tasks', {
    method: 'POST',
    body: payload,
  });
}

export function updateTask(id, updates) {
  return apiRequest(`/api/tasks/${id}`, {
    method: 'PATCH',
    body: updates,
  });
}

export function deleteTask(id) {
  return apiRequest(`/api/tasks/${id}`, {
    method: 'DELETE',
  });
}
