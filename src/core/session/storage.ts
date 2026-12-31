import type { StateStorage } from "zustand/middleware";

/**
 * localStorage that never throws. If the browser blocks it, the night carries on in
 * memory and `onBlocked` lets the interface warn that a refresh will lose progress.
 */
export function createSafeStorage(getStorage: () => Storage, onBlocked: () => void): StateStorage {
  const memory = new Map<string, string>();
  const attempt = <T>(action: (storage: Storage) => T, fallback: () => T): T => {
    try {
      return action(getStorage());
    } catch {
      onBlocked();
      return fallback();
    }
  };
  return {
    getItem: (key) =>
      attempt(
        (s) => s.getItem(key),
        () => memory.get(key) ?? null,
      ),
    setItem: (key, value) => {
      memory.set(key, value);
      attempt(
        (s) => s.setItem(key, value),
        () => undefined,
      );
    },
    removeItem: (key) => {
      memory.delete(key);
      attempt(
        (s) => s.removeItem(key),
        () => undefined,
      );
    },
  };
}
