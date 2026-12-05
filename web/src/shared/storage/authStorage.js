const TOKEN_KEY = '@personal_tracker_auth_token';

export function getStoredToken() {
  return window.localStorage.getItem(TOKEN_KEY);
}

export function saveStoredToken(token) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}
