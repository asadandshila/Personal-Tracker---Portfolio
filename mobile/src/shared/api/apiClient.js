import { getStoredApiBaseUrl, getStoredToken } from '../storage/authStorage';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export async function apiRequest(path, options = {}) {
  const baseUrl = (options.baseUrlOverride || (await getStoredApiBaseUrl())).replace(/\/+$/, '');
  const token = options.skipAuth ? null : await getStoredToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch (networkError) {
    throw new Error(
      `Unable to reach API at ${baseUrl}. Make sure the Express server is running (${networkError.message}).`,
    );
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }

  if (response.status === 401 && !options.skipAuth && unauthorizedHandler) {
    unauthorizedHandler();
  }

  if (!response.ok) {
    throw new Error(data?.error || `Request failed with status ${response.status}`);
  }

  return data;
}
