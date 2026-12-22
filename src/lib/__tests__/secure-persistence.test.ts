import { createSecureStoreAdapter, sanitizeSecureStoreKey } from "@/lib/secure-persistence";

function createInMemoryDriver() {
  const store = new Map<string, string>();
  const validKeyPattern = /^[A-Za-z0-9._-]+$/;

  const assertValidKey = (key: string) => {
    if (!key || !validKeyPattern.test(key)) {
      throw new Error(`Invalid SecureStore key: "${key}"`);
    }
  };

  return {
    store,
    driver: {
      getItemAsync: async (key: string) => {
        assertValidKey(key);
        return store.get(key) ?? null;
      },
      setItemAsync: async (key: string, value: string) => {
        assertValidKey(key);
        if (value.length > 2048) {
          throw new Error("Value exceeds SecureStore 2048-byte limit");
        }
        store.set(key, value);
      },
      deleteItemAsync: async (key: string) => {
        assertValidKey(key);
        store.delete(key);
      },
    },
  };
}

describe("secure-persistence", () => {
  it("sanitizes Firebase keys with colons and brackets into SecureStore-safe keys", () => {
    const rawKey = "firebase:authUser:AIzaSyTestKey123:[DEFAULT]";
    const safeKey = sanitizeSecureStoreKey(rawKey);

    expect(safeKey).toMatch(/^[A-Za-z0-9._-]+$/);
    expect(safeKey).not.toContain(":");
    expect(safeKey).not.toContain("[");
  });

  it("persists and retrieves standard Firebase session strings without hitting AsyncStorage", async () => {
    const { driver } = createInMemoryDriver();
    const adapter = createSecureStoreAdapter(driver);
    const firebaseKey = "firebase:authUser:AIzaSyTestKey123:[DEFAULT]";
    const payload = JSON.stringify({ uid: "user-123", email: "student@primakara.ac.id" });

    await adapter.setItem(firebaseKey, payload);
    const restored = await adapter.getItem(firebaseKey);

    expect(restored).toBe(payload);
  });

  it("chunks and reassembles payloads exceeding 2048 bytes transparently", async () => {
    const { driver, store } = createInMemoryDriver();
    const adapter = createSecureStoreAdapter(driver);
    const firebaseKey = "firebase:authUser:AIzaSyLargeToken:[DEFAULT]";
    const largePayload = JSON.stringify({
      uid: "user-999",
      stsTokenManager: {
        accessToken: "x".repeat(2400),
        refreshToken: "r".repeat(1800),
      },
    });

    await adapter.setItem(firebaseKey, largePayload);
    expect(store.size).toBeGreaterThan(2);

    const restored = await adapter.getItem(firebaseKey);
    expect(restored).toBe(largePayload);
  });

  it("cleans up all chunks when overwritten by a small value or removed", async () => {
    const { driver, store } = createInMemoryDriver();
    const adapter = createSecureStoreAdapter(driver);
    const firebaseKey = "firebase:authUser:AIzaSyCleanup:[DEFAULT]";
    const largePayload = "token_segment_".repeat(300);

    await adapter.setItem(firebaseKey, largePayload);
    expect(store.size).toBeGreaterThan(2);

    await adapter.setItem(firebaseKey, "short-payload");
    expect(await adapter.getItem(firebaseKey)).toBe("short-payload");
    expect(store.size).toBe(1);

    await adapter.removeItem(firebaseKey);
    expect(await adapter.getItem(firebaseKey)).toBeNull();
    expect(store.size).toBe(0);
  });
});
