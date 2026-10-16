/**
 * Storage Utility for TravelTales
 * Uses versioned, namespaced keys: traveltales:v1:...
 * Safe try/catch error handling with graceful fallback to defaults
 */

const STORAGE_PREFIX = 'traveltales:v1:';

export const storage = {
  get(key, defaultValue = null) {
    if (typeof window === 'undefined') return defaultValue;
    try {
      const item = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
      if (item === null) return defaultValue;
      return JSON.parse(item);
    } catch (error) {
      console.warn(`[TravelTales Storage] Failed to read key "${key}":`, error);
      return defaultValue;
    }
  },

  set(key, value) {
    if (typeof window === 'undefined') return false;
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`[TravelTales Storage] Failed to set key "${key}":`, error);
      return false;
    }
  },

  remove(key) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
    } catch (error) {
      console.warn(`[TravelTales Storage] Failed to remove key "${key}":`, error);
    }
  },

  clearAllTravelTales() {
    if (typeof window === 'undefined') return;
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(STORAGE_PREFIX))
        .forEach((k) => localStorage.removeItem(k));
    } catch (error) {
      console.error('[TravelTales Storage] Failed to clear items:', error);
    }
  }
};

let idCounter = 0;
export function generateUniqueId(prefix = 'id') {
  idCounter += 1;
  return `${prefix}-${Date.now()}-${idCounter}`;
}
