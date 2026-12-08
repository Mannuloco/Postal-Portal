import { Platform } from 'react-native';
import Constants from 'expo-constants';

const LOCALHOST_ALIASES = ['localhost', '127.0.0.1', '[::1]', '::1'];
const API_PORT = 5164;

function stripPort(hostUri?: string | null): string | null {
  if (!hostUri) return null;
  return hostUri.replace(/:\d+$/, '');
}

export function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');

  const expoHost = stripPort(Constants.expoConfig?.hostUri ?? undefined);

  let host: string;
  if (Platform.OS === 'android') {
    host =
      expoHost && !LOCALHOST_ALIASES.includes(expoHost)
        ? expoHost
        : '10.0.2.2';
  } else {
    host = expoHost ?? 'localhost';
  }

  return `http://${host}:${API_PORT}`;
}

export const API_BASE_URL = getApiBaseUrl();
