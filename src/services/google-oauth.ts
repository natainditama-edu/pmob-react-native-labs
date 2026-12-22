import type { User } from "firebase/auth";
import { Platform, TurboModuleRegistry } from "react-native";

import { readGoogleWebClientId } from "@/config/firebase-env";
import { AuthDomainError, authService } from "@/services/auth-service";

const GOOGLE_HOST_SUFFIX = ".apps.googleusercontent.com";

export interface NativeGoogleSigninDriver {
  configure(options: { webClientId: string }): void;
  hasPlayServices(options: { showPlayServicesUpdateDialog: boolean }): Promise<boolean>;
  signIn(): Promise<{ type: "success"; data: { idToken: string | null } } | { type: "cancelled"; data: null }>;
  signOut(): Promise<null>;
}

export interface GoogleSignInDependencies {
  platformOs: string;
  getWebClientId: () => string | undefined;
  getNativeModule: () => NativeGoogleSigninDriver | null;
  signInWebPopup: () => Promise<User>;
  signInWithIdToken: (idToken: string) => Promise<User>;
}

export function deriveIosUrlScheme(webClientId: string | undefined): string {
  if (webClientId && webClientId.endsWith(GOOGLE_HOST_SUFFIX)) {
    const prefix = webClientId.slice(0, -GOOGLE_HOST_SUFFIX.length);
    if (prefix.length > 0) {
      return `com.googleusercontent.apps.${prefix}`;
    }
  }
  return "com.googleusercontent.apps.placeholder";
}

// Non-enforcing check prevents TurboModule crash when running inside Expo Go.
export function resolveNativeGoogleSignin(): NativeGoogleSigninDriver | null {
  if (Platform.OS === "web") {
    return null;
  }
  const hasNativeBinary = TurboModuleRegistry.get("RNGoogleSignin") !== null;
  if (!hasNativeBinary) {
    return null;
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pkg = require("@react-native-google-signin/google-signin") as {
    GoogleSignin: NativeGoogleSigninDriver;
  };
  return pkg.GoogleSignin;
}

export async function signOutGoogleSession(
  getNativeModule: () => NativeGoogleSigninDriver | null = resolveNativeGoogleSignin
): Promise<void> {
  const nativeGoogle = getNativeModule();
  if (!nativeGoogle) {
    return;
  }
  await nativeGoogle.signOut().catch(() => {
    // Ignore when no Google session is cached on device.
  });
}

export function createGoogleSignInHandler(deps: GoogleSignInDependencies) {
  return async function authenticate(): Promise<User | null> {
    if (deps.platformOs === "web") {
      return deps.signInWebPopup();
    }

    const webClientId = deps.getWebClientId();
    if (!webClientId) {
      throw new AuthDomainError(
        "auth/google-client-id-missing",
        "Isi EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID dari Firebase Console (Google Sign-In -> Web SDK configuration) pada berkas .env."
      );
    }

    const nativeGoogle = deps.getNativeModule();
    if (!nativeGoogle) {
      throw new AuthDomainError(
        "auth/google-native-unavailable",
        "Google Sign-In pada Android/iOS memerlukan Development Build (npx expo run:android) atau dapat diuji langsung melalui Expo Web (npx expo start --web)."
      );
    }

    nativeGoogle.configure({ webClientId });
    await nativeGoogle.hasPlayServices({ showPlayServicesUpdateDialog: true });

    const response = await nativeGoogle.signIn();
    if (response.type === "cancelled") {
      return null;
    }

    const idToken = response.data.idToken;
    if (!idToken) {
      throw new AuthDomainError(
        "auth/missing-id-token",
        "Google tidak mengembalikan ID Token. Pastikan Web Client ID dari Firebase Auth dan SHA-1 Android telah terdaftar."
      );
    }

    return deps.signInWithIdToken(idToken);
  };
}

export const authenticateWithGoogle = createGoogleSignInHandler({
  platformOs: Platform.OS,
  getWebClientId: () => readGoogleWebClientId(),
  getNativeModule: resolveNativeGoogleSignin,
  signInWebPopup: () => authService.signInWithGoogleWebPopup(),
  signInWithIdToken: (idToken) => authService.signInWithGoogleIdToken(idToken),
});
