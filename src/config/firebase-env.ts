import type { FirebaseOptions } from "firebase/app";

export const REQUIRED_FIREBASE_ENV_KEYS = [
  "EXPO_PUBLIC_FIREBASE_API_KEY",
  "EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "EXPO_PUBLIC_FIREBASE_PROJECT_ID",
  "EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "EXPO_PUBLIC_FIREBASE_APP_ID",
] as const;

export type FirebaseEnvKey = (typeof REQUIRED_FIREBASE_ENV_KEYS)[number];
export type RawEnvRecord = Partial<Record<string, string | undefined>>;

export interface ParsedFirebaseConfig {
  isConfigured: boolean;
  missingKeys: FirebaseEnvKey[];
  options: FirebaseOptions;
}

const PLACEHOLDER_PATTERNS = [/^your_/i, /^placeholder/i, /^isi_/i, /^replace_/i, /^xxxx/i];

function isUsableEnvValue(value: string | undefined): value is string {
  if (typeof value !== "string") {
    return false;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return false;
  }
  return !PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(trimmed));
}

// babel-preset-expo inlines EXPO_PUBLIC_* variables only on static dot-property reads.
export function readExpoFirebaseEnv(): RawEnvRecord {
  return {
    EXPO_PUBLIC_FIREBASE_API_KEY: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    EXPO_PUBLIC_FIREBASE_PROJECT_ID: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
    EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    EXPO_PUBLIC_FIREBASE_APP_ID: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  };
}

export function readGoogleOAuthEnv() {
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() || undefined;
  const androidClientId = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID?.trim() || undefined;
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() || undefined;

  return {
    webClientId,
    androidClientId,
    iosClientId,
    hasNativeClientIds: Boolean(webClientId || androidClientId || iosClientId),
  };
}

export function getMissingFirebaseEnvKeys(env: RawEnvRecord): FirebaseEnvKey[] {
  return REQUIRED_FIREBASE_ENV_KEYS.filter((key) => !isUsableEnvValue(env[key]));
}

export function parseFirebaseConfig(env: RawEnvRecord = readExpoFirebaseEnv()): ParsedFirebaseConfig {
  const missingKeys = getMissingFirebaseEnvKeys(env);

  return {
    isConfigured: missingKeys.length === 0,
    missingKeys,
    options: {
      apiKey: env.EXPO_PUBLIC_FIREBASE_API_KEY?.trim() ?? "",
      authDomain: env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() ?? "",
      projectId: env.EXPO_PUBLIC_FIREBASE_PROJECT_ID?.trim() ?? "",
      storageBucket: env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() ?? "",
      messagingSenderId: env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? "",
      appId: env.EXPO_PUBLIC_FIREBASE_APP_ID?.trim() ?? "",
    },
  };
}
