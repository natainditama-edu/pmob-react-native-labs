import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import * as FirebaseAuthModule from "firebase/auth";
import { getAuth, initializeAuth, type Auth, type Persistence } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { Platform } from "react-native";

import { parseFirebaseConfig } from "@/config/firebase-env";
import { secureStorePersistence, type PersistenceStorageAdapter } from "@/lib/secure-persistence";

type GetRnPersistenceFn = (storage: PersistenceStorageAdapter) => Persistence;

function resolveNativeAuth(app: FirebaseApp): Auth {
  if (Platform.OS === "web") {
    return getAuth(app);
  }

  // @firebase/auth exports getReactNativePersistence only from its react-native bundle target.
  const maybeGetRnPersistence = (FirebaseAuthModule as unknown as { getReactNativePersistence?: GetRnPersistenceFn })
    .getReactNativePersistence;

  if (typeof maybeGetRnPersistence !== "function") {
    return getAuth(app);
  }

  try {
    return initializeAuth(app, {
      persistence: maybeGetRnPersistence(secureStorePersistence),
    });
  } catch {
    // Fast Refresh re-evaluates module code while the default Auth instance is already registered.
    return getAuth(app);
  }
}

const parsedConfig = parseFirebaseConfig();

export const IS_FIREBASE_CONFIGURED = parsedConfig.isConfigured;
export const MISSING_FIREBASE_ENV_KEYS = parsedConfig.missingKeys;

export const FIREBASE_APP: FirebaseApp | null = IS_FIREBASE_CONFIGURED
  ? getApps().length > 0
    ? getApp()
    : initializeApp(parsedConfig.options)
  : null;

export const FIREBASE_AUTH: Auth | null = FIREBASE_APP ? resolveNativeAuth(FIREBASE_APP) : null;
export const FIREBASE_DB: Firestore | null = FIREBASE_APP ? getFirestore(FIREBASE_APP) : null;
