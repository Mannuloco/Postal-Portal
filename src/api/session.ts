import { Platform } from 'react-native';

const ACCESS_TOKEN_KEY = 'postal-portal.access-token';

export async function getAccessToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return sessionStorage.getItem(ACCESS_TOKEN_KEY);
  }

  const SecureStore = await import('expo-secure-store');
  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}
