import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export interface StorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  clear(): Promise<void>;
}

class AsyncStorageStorage implements StorageAdapter {
  async getItem(key: string): Promise<string | null> {
    return AsyncStorage.getItem(key);
  }
  async setItem(key: string, value: string): Promise<void> {
    return AsyncStorage.setItem(key, value);
  }
  async removeItem(key: string): Promise<void> {
    return AsyncStorage.removeItem(key);
  }
  async clear(): Promise<void> {
    return AsyncStorage.clear();
  }
}

class MMKVStorage implements StorageAdapter {
  private mmkv: any = null;

  constructor() {
    if (Platform.OS !== 'web') {
      try {
        const { MMKV } = require('react-native-mmkv');
        this.mmkv = new MMKV();
      } catch (e) {
        console.warn('MMKV failed to initialize, falling back to AsyncStorage', e);
      }
    }
  }

  isAvailable(): boolean {
    return this.mmkv !== null;
  }

  async getItem(key: string): Promise<string | null> {
    if (this.mmkv) {
      return this.mmkv.getString(key) ?? null;
    }
    return AsyncStorage.getItem(key);
  }

  async setItem(key: string, value: string): Promise<void> {
    if (this.mmkv) {
      this.mmkv.set(key, value);
      return;
    }
    return AsyncStorage.setItem(key, value);
  }

  async removeItem(key: string): Promise<void> {
    if (this.mmkv) {
      this.mmkv.delete(key);
      return;
    }
    return AsyncStorage.removeItem(key);
  }

  async clear(): Promise<void> {
    if (this.mmkv) {
      this.mmkv.clearAll();
      return;
    }
    return AsyncStorage.clear();
  }
}

const mmkvInstance = new MMKVStorage();
export const storageAdapter: StorageAdapter = mmkvInstance.isAvailable() 
  ? mmkvInstance 
  : new AsyncStorageStorage();
