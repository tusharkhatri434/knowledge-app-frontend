import { create } from 'zustand';
import { AuthService, UserSession } from '../../services/repositories/authRepository';

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  session: UserSession | null;
  error: string | null;
  transactionId: string | null;

  initSession: () => Promise<void>;
  sendOtp: (mobile: string) => Promise<void>;
  verifyOtp: (mobile: string, otp: string) => Promise<void>;
  selectRole: (role: 'Advocate' | 'Client') => Promise<void>;
  completeRegistration: (name: string, profileId?: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthenticated: false,
  isLoading: false,
  session: null,
  error: null,
  transactionId: null,

  initSession: async () => {
    set({ isLoading: true });
    try {
      const session = await AuthService.getStoredSession();
      if (session && session.token) {
        set({ session, isAuthenticated: true, error: null });
      } else {
        set({ session: null, isAuthenticated: false });
      }
    } catch (e: any) {
      set({ error: e.message || 'Failed to initialize session' });
    } finally {
      set({ isLoading: false });
    }
  },

  sendOtp: async (mobile: string) => {
    set({ isLoading: true, error: null });
    try {
      const { transactionId } = await AuthService.sendOtp(mobile);
      set({ transactionId: transactionId ?? null });
    } catch (e: any) {
      set({ error: e.message || 'Failed to send OTP' });
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },

  verifyOtp: async (mobile: string, otp: string) => {
    set({ isLoading: true, error: null });
    try {
      const session = await AuthService.verifyOtp(mobile, otp, get().transactionId ?? undefined);
      set({ session, isAuthenticated: true });
    } catch (e: any) {
      set({ error: e.message || 'Incorrect OTP' });
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },

  selectRole: async (role: 'Advocate' | 'Client') => {
    set({ isLoading: true, error: null });
    try {
      const updated = await AuthService.updateStoredSession({ role });
      set({ session: updated });
    } catch (e: any) {
      set({ error: e.message || 'Failed to select role' });
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },

  completeRegistration: async (name: string, profileId?: string) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await AuthService.updateStoredSession({ name, isRegistered: true, ...(profileId && { profileId }) });
      set({ session: updated });
    } catch (e: any) {
      set({ error: e.message || 'Failed to complete registration' });
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await AuthService.logout();
      set({ session: null, isAuthenticated: false, error: null });
    } catch (e: any) {
      set({ error: e.message || 'Failed to log out' });
    } finally {
      set({ isLoading: false });
    }
  },
}));
