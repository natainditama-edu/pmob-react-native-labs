import * as SecureStore from "expo-secure-store";

export interface SecureStoreDriver {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}

export interface PersistenceStorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

// Keep chunks well under iOS Keychain / Android Keystore 2048-byte entry limit.
const MAX_CHUNK_CHARS = 1500;
const CHUNK_META_PREFIX = "__chunked__:";

// SecureStore only accepts [A-Za-z0-9._-]; hex-encode everything else to prevent collisions.
export function sanitizeSecureStoreKey(rawKey: string): string {
  return rawKey.replace(/[^A-Za-z0-9.-]/g, (char) => `_${char.charCodeAt(0).toString(16)}_`);
}

function chunkKey(baseKey: string, index: number): string {
  return `${baseKey}.__c${index}`;
}

function parseChunkCount(rawValue: string | null): number | null {
  if (!rawValue || !rawValue.startsWith(CHUNK_META_PREFIX)) {
    return null;
  }
  const count = Number.parseInt(rawValue.slice(CHUNK_META_PREFIX.length), 10);
  return Number.isFinite(count) && count > 0 ? count : null;
}

export function createSecureStoreAdapter(driver: SecureStoreDriver = SecureStore): PersistenceStorageAdapter {
  const clearExistingChunks = async (safeKey: string) => {
    const existing = await driver.getItemAsync(safeKey);
    const existingCount = parseChunkCount(existing);
    if (!existingCount) {
      return;
    }
    const deletions: Promise<void>[] = [];
    for (let i = 0; i < existingCount; i += 1) {
      deletions.push(driver.deleteItemAsync(chunkKey(safeKey, i)));
    }
    await Promise.all(deletions);
  };

  return {
    async getItem(key: string): Promise<string | null> {
      const safeKey = sanitizeSecureStoreKey(key);
      const rootValue = await driver.getItemAsync(safeKey);
      if (rootValue === null) {
        return null;
      }

      const count = parseChunkCount(rootValue);
      if (count === null) {
        return rootValue;
      }

      const parts = await Promise.all(
        Array.from({ length: count }, (_, index) => driver.getItemAsync(chunkKey(safeKey, index)))
      );
      if (parts.some((part) => part === null)) {
        return null;
      }
      return parts.join("");
    },

    async setItem(key: string, value: string): Promise<void> {
      const safeKey = sanitizeSecureStoreKey(key);
      await clearExistingChunks(safeKey);

      if (value.length <= MAX_CHUNK_CHARS) {
        await driver.setItemAsync(safeKey, value);
        return;
      }

      const chunks: string[] = [];
      for (let offset = 0; offset < value.length; offset += MAX_CHUNK_CHARS) {
        chunks.push(value.slice(offset, offset + MAX_CHUNK_CHARS));
      }

      await Promise.all(chunks.map((segment, index) => driver.setItemAsync(chunkKey(safeKey, index), segment)));
      await driver.setItemAsync(safeKey, `${CHUNK_META_PREFIX}${chunks.length}`);
    },

    async removeItem(key: string): Promise<void> {
      const safeKey = sanitizeSecureStoreKey(key);
      await clearExistingChunks(safeKey);
      await driver.deleteItemAsync(safeKey);
    },
  };
}

export const secureStorePersistence = createSecureStoreAdapter();
