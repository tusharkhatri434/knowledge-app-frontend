import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { storageAdapter } from '../storage/storageAdapter';
import { MockDatabase } from '../mock/mockDatabase';
import { IS_MOCK_MODE, http, setAuthToken, setRefreshToken } from '../api/apiClient';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';
const REFRESH_KEY = 'auth_refresh_token';

// Mock Network Delay helper
export const delay = (ms = 800) => new Promise(resolve => setTimeout(resolve, ms));

export interface UserSession {
  token: string;
  role: 'Advocate' | 'Client' | null;
  mobile: string;
  userId: string;
  name?: string;
  isRegistered?: boolean;
  profileId?: string; // id in DB — e.g. 'adv-1', 'cli-1'
}

export class AuthService {
  private static async setSecureItem(key: string, value: string) {
    if (Platform.OS === 'web') {
      await storageAdapter.setItem(key, value);
    } else {
      await SecureStore.setItemAsync(key, value);
    }
  }

  private static async getSecureItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return storageAdapter.getItem(key);
    } else {
      return SecureStore.getItemAsync(key);
    }
  }

  private static async removeSecureItem(key: string) {
    if (Platform.OS === 'web') {
      await storageAdapter.removeItem(key);
    } else {
      await SecureStore.deleteItemAsync(key);
    }
  }

  static async sendOtp(mobile: string): Promise<{ success: boolean; message: string; transactionId?: string }> {
    if (!IS_MOCK_MODE) {
      const data = await http.post('/auth/send-otp', { phone: mobile, country_code: '+91' });
      // Stage mode: backend returns a transaction_id we must echo back on verify.
      return { success: data.success, message: data.message, transactionId: data.transaction_id };
    }

    await delay();
    if (mobile.length < 10) {
      throw new Error('Invalid mobile number. Enter a 10-digit number.');
    }
    return { success: true, message: 'OTP sent successfully to ' + mobile, transactionId: `mock-${mobile}` };
  }

  static async verifyOtp(mobile: string, otp: string, transactionId?: string): Promise<UserSession> {
    if (!IS_MOCK_MODE) {
      const data = await http.post('/auth/verify-otp', {
        transaction_id: transactionId,
        phone: mobile,
        otp,
        country_code: '+91',
      });
      const { access_token, refresh_token, user } = data;

      const session: UserSession = {
        token: access_token,
        role: (user.role as 'Advocate' | 'Client' | null) || null,
        mobile,
        userId: user._id,
        name: user.name || undefined,
        isRegistered: user.isRegistered || false,
        profileId: user.profileId || undefined,
      };

      setAuthToken(access_token);
      if (refresh_token) setRefreshToken(refresh_token);
      await this.setSecureItem(TOKEN_KEY, access_token);
      await this.setSecureItem(USER_KEY, JSON.stringify(session));
      if (refresh_token) await this.setSecureItem(REFRESH_KEY, refresh_token);

      return session;
    }

    // Mock mode
    await delay();
    if (otp !== '111111') throw new Error('Incorrect OTP. Enter 111111.');

    const userId = `usr-${mobile}`;
    const existing = await this.getStoredSession();
    const isReturning = existing && existing.mobile === mobile;

    // Recognize pre-seeded demo profiles by mobile so they skip registration
    // and land directly on their dashboard with cases/chats already linked.
    // This runs unconditionally and takes priority over any stale stored
    // session, so a demo number always resolves to its seeded profile.
    let seededRole: 'Advocate' | 'Client' | null = null;
    let seededName: string | undefined;
    let seededProfileId: string | undefined;
    const advocates = await MockDatabase.getAdvocates();
    const adv = advocates.find((a: any) => a.mobile === mobile);
    if (adv) {
      seededRole = 'Advocate';
      seededName = adv.name;
      seededProfileId = adv.id;
    } else {
      const clients = await MockDatabase.getClients();
      const cli = clients.find((c: any) => c.mobile === mobile);
      if (cli) {
        seededRole = 'Client';
        seededName = cli.name;
        seededProfileId = cli.id;
      }
    }
    const isSeeded = !!seededProfileId;

    const payload = {
      sub: userId,
      mobile,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
    };
    const fakeJwt = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify(payload))}.mocksignature`;

    // Priority: seeded demo profile > stored (returning) session > blank/new user.
    const session: UserSession = {
      token: fakeJwt,
      role: isSeeded ? seededRole : isReturning ? existing!.role : null,
      mobile,
      userId,
      name: isSeeded ? seededName : isReturning ? existing!.name : undefined,
      isRegistered: isSeeded ? true : isReturning ? existing!.isRegistered : false,
      profileId: isSeeded ? seededProfileId : isReturning ? existing!.profileId : undefined,
    };

    setAuthToken(fakeJwt);
    await this.setSecureItem(TOKEN_KEY, fakeJwt);
    await this.setSecureItem(USER_KEY, JSON.stringify(session));
    return session;
  }

  static async selectRole(role: 'Advocate' | 'Client'): Promise<void> {
    if (!IS_MOCK_MODE) {
      await http.post('/auth/select-role', { role });
    }
    await this.updateStoredSession({ role });
  }

  static async getStoredSession(): Promise<UserSession | null> {
    try {
      const userStr = await this.getSecureItem(USER_KEY);
      if (!userStr) return null;
      const session = JSON.parse(userStr) as UserSession;
      // Re-hydrate the HTTP client tokens on app start so authed requests work
      // after a cold launch (and token refresh has its refresh token).
      if (session?.token && !IS_MOCK_MODE) {
        setAuthToken(session.token);
        const refreshStr = await this.getSecureItem(REFRESH_KEY);
        if (refreshStr) setRefreshToken(refreshStr);
      }
      return session;
    } catch (e) {
      return null;
    }
  }

  static async updateStoredSession(session: Partial<UserSession>): Promise<UserSession> {
    const current = await this.getStoredSession();
    if (!current) throw new Error('No active session found');
    const updated = { ...current, ...session };
    await this.setSecureItem(USER_KEY, JSON.stringify(updated));
    return updated;
  }

  static async logout(): Promise<void> {
    if (!IS_MOCK_MODE) {
      const refreshStr = await this.getSecureItem(REFRESH_KEY);
      try { await http.post('/auth/logout', { refresh_token: refreshStr }); } catch (_) {}
    }
    await delay(300);
    setAuthToken(null);
    setRefreshToken(null);
    await this.removeSecureItem(TOKEN_KEY);
    await this.removeSecureItem(USER_KEY);
    await this.removeSecureItem(REFRESH_KEY);
  }

  static async refreshSession(): Promise<UserSession> {
    await delay(500);
    const session = await this.getStoredSession();
    if (!session) throw new Error('Session expired');
    return session;
  }
}
