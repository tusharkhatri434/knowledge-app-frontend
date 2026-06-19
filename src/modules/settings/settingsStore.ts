import { create } from 'zustand';
import { storageAdapter } from '../../services/storage/storageAdapter';

const LANG_KEY = 'settings_lang';

interface SettingsState {
  language: string | null;
  isInitialized: boolean;
  initSettings: () => Promise<void>;
  setLanguage: (lang: string) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  language: null,
  isInitialized: false,

  initSettings: async () => {
    try {
      const storedLang = await storageAdapter.getItem(LANG_KEY);
      set({ language: storedLang, isInitialized: true });
    } catch (e) {
      set({ language: 'English', isInitialized: true });
    }
  },

  setLanguage: async (lang: string) => {
    try {
      await storageAdapter.setItem(LANG_KEY, lang);
      set({ language: lang });
    } catch (e) {
      console.error('Failed to save language settings', e);
    }
  },
}));
