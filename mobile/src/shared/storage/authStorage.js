import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@personal_tracker_auth_token';

export async function getStoredToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function saveStoredToken(token) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function clearStoredToken() {
  await AsyncStorage.removeItem(TOKEN_KEY);
}
