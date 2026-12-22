import {
  AuthRequest,
  exchangeCodeAsync,
  makeRedirectUri,
  Prompt,
  ResponseType,
  type DiscoveryDocument,
} from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import type { User } from "firebase/auth";
import { Platform } from "react-native";

import { readGoogleOAuthEnv } from "@/config/firebase-env";
import { AuthDomainError, authService } from "@/services/auth-service";

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_DISCOVERY: DiscoveryDocument = {
  authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
  tokenEndpoint: "https://oauth2.googleapis.com/token",
  revocationEndpoint: "https://oauth2.googleapis.com/revoke",
};

const GOOGLE_SCOPES = ["openid", "profile", "email"];
const GOOGLE_HOST_SUFFIX = ".apps.googleusercontent.com";
const APP_FALLBACK_REDIRECT_URI = "com.natatama.pmobreactnativelabs:/oauthredirect";

export function resolveGoogleRedirectUri(clientId: string): string {
  if (clientId.endsWith(GOOGLE_HOST_SUFFIX)) {
    const clientPrefix = clientId.slice(0, -GOOGLE_HOST_SUFFIX.length);
    return `com.googleusercontent.apps.${clientPrefix}:/oauthredirect`;
  }
  try {
    return makeRedirectUri({
      native: APP_FALLBACK_REDIRECT_URI,
      scheme: "com.natatama.pmobreactnativelabs",
      path: "oauthredirect",
    });
  } catch {
    return APP_FALLBACK_REDIRECT_URI;
  }
}

export function resolvePlatformGoogleClientId(env = readGoogleOAuthEnv()): string | undefined {
  if (Platform.OS === "ios") {
    return env.iosClientId ?? env.webClientId;
  }
  if (Platform.OS === "android") {
    return env.androidClientId ?? env.webClientId;
  }
  return env.webClientId;
}

export async function authenticateWithGoogle(): Promise<User | null> {
  if (Platform.OS === "web") {
    return authService.signInWithGoogleWebPopup();
  }

  const clientId = resolvePlatformGoogleClientId();
  if (!clientId) {
    throw new AuthDomainError(
      "auth/google-client-id-missing",
      "Isi EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID / EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID (atau EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID) pada berkas .env.local untuk mengaktifkan Google Sign-In di perangkat mobile."
    );
  }

  const redirectUri = resolveGoogleRedirectUri(clientId);
  const request = new AuthRequest({
    clientId,
    scopes: GOOGLE_SCOPES,
    redirectUri,
    responseType: ResponseType.Code,
    usePKCE: true,
    prompt: Prompt.SelectAccount,
  });

  const authResult = await request.promptAsync(GOOGLE_DISCOVERY);
  if (authResult.type === "cancel" || authResult.type === "dismiss") {
    return null;
  }

  if (authResult.type !== "success" || !authResult.params.code) {
    throw new AuthDomainError("auth/google-oauth-failed", "Gagal memperoleh kode otorisasi dari Google.");
  }

  const tokenResult = await exchangeCodeAsync(
    {
      clientId,
      code: authResult.params.code,
      redirectUri,
      extraParams: request.codeVerifier ? { code_verifier: request.codeVerifier } : undefined,
    },
    GOOGLE_DISCOVERY
  );

  if (!tokenResult.idToken) {
    throw new AuthDomainError("auth/missing-id-token", "Google tidak mengembalikan ID Token yang valid.");
  }

  return authService.signInWithGoogleIdToken(tokenResult.idToken);
}
