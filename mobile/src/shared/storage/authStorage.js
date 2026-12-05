import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const TOKEN_KEY = '@personal_tracker_auth_token';
const BASE_URL_KEY = '@personal_tracker_api_base_url';

export function getDefaultApiBaseUrl() {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:4000';
  }
  return 'http://localhost:4000';
}

export async function getStoredToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function saveStoredToken(token) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function clearStoredToken() {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

export async function getStoredApiBaseUrl() {
  const saved = await AsyncStorage.getItem(BASE_URL_KEY);
  return saved && saved.trim() ? saved.trim() : getDefaultApiBaseUrl();
}

export async function saveStoredApiBaseUrl(url) {
  const normalized = url.trim().replace(/\/+$/, '');
  await AsyncStorage.setItem(BASE_URL_KEY, normalized);
  return normalized;
}
