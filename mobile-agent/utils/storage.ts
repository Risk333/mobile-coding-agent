import AsyncStorage from '@react-native-async-storage/async-storage';
import { StateStorage } from 'zustand/middleware';

/**
 * Modular Storage Adapter
 * Wraps AsyncStorage to conform to Zustand's StateStorage interface.
 * Allows easy swapping to other storage engines (e.g., MMKV, SecureStore) in the future.
 */

export const storageAdapter: StateStorage = {
    getItem: async (name: string): Promise<string | null> => {
        try {
            const value = await AsyncStorage.getItem(name);
            return value;
        } catch (e) {
            console.error('[Storage] Failed to getItem:', name, e);
            return null;
        }
    },
    setItem: async (name: string, value: string): Promise<void> => {
        try {
            await AsyncStorage.setItem(name, value);
        } catch (e) {
            console.error('[Storage] Failed to setItem:', name, e);
        }
    },
    removeItem: async (name: string): Promise<void> => {
        try {
            await AsyncStorage.removeItem(name);
        } catch (e) {
            console.error('[Storage] Failed to removeItem:', name, e);
        }
    },
};

/**
 * Helper for non-store usage (if needed)
 */
export const clearAllStorage = async () => {
    try {
        await AsyncStorage.clear();
        console.log('[Storage] Cleared all data');
    } catch (e) {
        console.error('[Storage] Failed to clear storage', e);
    }
};
