import { apiRequest } from '../../../../shared/api/apiClient';

export function fetchTransactions() {
  return apiRequest('/api/finance');
}

export function createTransaction(payload) {
  return apiRequest('/api/finance', {
    method: 'POST',
    body: payload,
  });
}

export function updateTransaction(id, updates) {
  return apiRequest(`/api/finance/${id}`, {
    method: 'PATCH',
    body: updates,
  });
}

export function deleteTransaction(id) {
  return apiRequest(`/api/finance/${id}`, {
    method: 'DELETE',
  });
}
