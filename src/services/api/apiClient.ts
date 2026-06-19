import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Switch to true to run fully offline on bundled mock JSON.
export const IS_MOCK_MODE = false;

const BACKEND_PORT = 3000;

/**
 * Resolve the dev API base URL.
 *
 * On a physical device (Expo Go) `localhost` points at the phone, not your Mac.
 * Metro embeds the dev machine's LAN IP in `Constants.expoConfig.hostUri`
 * (e.g. "192.168.1.5:8081"), so we reuse that host and just swap the port.
 * This means no hardcoded IP — it follows whatever network Expo is serving on.
 */
const getDevUrl = () => {
  const hostUri =
    (Constants.expoConfig as any)?.hostUri ||
    (Constants as any)?.expoGoConfig?.debuggerHost ||
    (Constants as any)?.manifest2?.extra?.expoGo?.developer?.host;
  const host = hostUri ? String(hostUri).split(':')[0] : undefined;

  if (host && host !== 'localhost' && host !== '127.0.0.1') {
    return `http://${host}:${BACKEND_PORT}/v1`;
  }
  // Fallbacks: Android emulator alias, else iOS simulator / web.
  if (Platform.OS === 'android') return `http://10.0.2.2:${BACKEND_PORT}/v1`;
  return `http://localhost:${BACKEND_PORT}/v1`;
};

const DEV_URL = getDevUrl();
const PROD_URL = 'https://api.yourdomain.com/v1'; // Must be HTTPS
export const API_BASE_URL = __DEV__ ? DEV_URL : PROD_URL;

// Visible once at startup so it's obvious which backend the app is talking to.
if (__DEV__) console.log(`[api] mock=${IS_MOCK_MODE} base=${API_BASE_URL}`);

// In-memory token (set after login)
let _authToken: string | null = null;
let _refreshToken: string | null = null;

export function setAuthToken(token: string | null) {
  _authToken = token;
}

export function setRefreshToken(token: string | null) {
  _refreshToken = token;
}

export function getAuthToken(): string | null {
  return _authToken;
}

async function request(method: string, path: string, body?: object, params?: Record<string, any>): Promise<any> {
  let urlStr = `${API_BASE_URL}${path}`;

  if (params) {
    const qs = Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join('&');
    if (qs) urlStr = `${urlStr}?${qs}`;
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (_authToken) headers['Authorization'] = `Bearer ${_authToken}`;

  const res = await fetch(urlStr, {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.error?.message || `Request failed with status ${res.status}`);
  }

  return data;
}

export const http = {
  get: (path: string, params?: Record<string, any>) => request('GET', path, undefined, params),
  post: (path: string, body?: object) => request('POST', path, body),
  put: (path: string, body?: object) => request('PUT', path, body),
  delete: (path: string, body?: object) => request('DELETE', path, body),
};
