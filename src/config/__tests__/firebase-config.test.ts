import { getMissingFirebaseEnvKeys, parseFirebaseConfig } from "@/config/firebase-env";

describe("firebase-env configuration parser", () => {
  const validEnv = {
    EXPO_PUBLIC_FIREBASE_API_KEY: "test-firebase-public-key-value",
    EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN: "pmob-labs-2026.firebaseapp.com",
    EXPO_PUBLIC_FIREBASE_PROJECT_ID: "pmob-labs-2026",
    EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET: "pmob-labs-2026.firebasestorage.app",
    EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: "1017939200000",
    EXPO_PUBLIC_FIREBASE_APP_ID: "1:1017939200000:web:abc123def456",
  };

  it("reports missing keys when environment variables are absent or blank", () => {
    const missing = getMissingFirebaseEnvKeys({
      EXPO_PUBLIC_FIREBASE_API_KEY: "   ",
      EXPO_PUBLIC_FIREBASE_PROJECT_ID: "pmob-labs-2026",
    });

    expect(missing).toContain("EXPO_PUBLIC_FIREBASE_API_KEY");
    expect(missing).toContain("EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN");
    expect(missing).not.toContain("EXPO_PUBLIC_FIREBASE_PROJECT_ID");
  });

  it("rejects placeholder template values as unconfigured", () => {
    const result = parseFirebaseConfig({
      ...validEnv,
      EXPO_PUBLIC_FIREBASE_API_KEY: "your_firebase_api_key_here",
    });

    expect(result.isConfigured).toBe(false);
    expect(result.missingKeys).toContain("EXPO_PUBLIC_FIREBASE_API_KEY");
  });

  it("parses complete environment variables into a ready FirebaseOptions object", () => {
    const result = parseFirebaseConfig(validEnv);

    expect(result.isConfigured).toBe(true);
    expect(result.missingKeys).toHaveLength(0);
    expect(result.options).toEqual({
      apiKey: "test-firebase-public-key-value",
      authDomain: "pmob-labs-2026.firebaseapp.com",
      projectId: "pmob-labs-2026",
      storageBucket: "pmob-labs-2026.firebasestorage.app",
      messagingSenderId: "1017939200000",
      appId: "1:1017939200000:web:abc123def456",
    });
  });
});
