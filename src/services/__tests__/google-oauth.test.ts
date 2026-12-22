import { createGoogleSignInHandler, deriveIosUrlScheme } from "@/services/google-oauth";

describe("deriveIosUrlScheme", () => {
  it("converts a Firebase Web Client ID into a reversed Google iOS URL scheme", () => {
    expect(deriveIosUrlScheme("1017939200000-sampleid.apps.googleusercontent.com")).toBe(
      "com.googleusercontent.apps.1017939200000-sampleid"
    );
  });

  it("returns safe placeholder scheme when Web Client ID is absent", () => {
    expect(deriveIosUrlScheme(undefined)).toBe("com.googleusercontent.apps.placeholder");
  });
});

describe("createGoogleSignInHandler", () => {
  const fakeFirebaseUser = { uid: "google-uid-1", email: "user@gmail.com" } as any;

  it("uses Firebase Auth signInWithPopup directly on Web", async () => {
    const signInWebPopup = jest.fn().mockResolvedValue(fakeFirebaseUser);
    const authenticate = createGoogleSignInHandler({
      platformOs: "web",
      getWebClientId: () => undefined,
      getNativeModule: () => null,
      signInWebPopup,
      signInWithIdToken: jest.fn(),
    });

    const user = await authenticate();

    expect(user).toBe(fakeFirebaseUser);
    expect(signInWebPopup).toHaveBeenCalledTimes(1);
  });

  it("throws actionable error on native when EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is missing", async () => {
    const authenticate = createGoogleSignInHandler({
      platformOs: "android",
      getWebClientId: () => undefined,
      getNativeModule: () => null,
      signInWebPopup: jest.fn(),
      signInWithIdToken: jest.fn(),
    });

    await expect(authenticate()).rejects.toThrow(/EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID/);
  });

  it("throws clear guidance when invoked inside Expo Go without RNGoogleSignin binary", async () => {
    const authenticate = createGoogleSignInHandler({
      platformOs: "android",
      getWebClientId: () => "1017939200000-sampleid.apps.googleusercontent.com",
      getNativeModule: () => null,
      signInWebPopup: jest.fn(),
      signInWithIdToken: jest.fn(),
    });

    await expect(authenticate()).rejects.toThrow(/Development Build/);
  });

  it("returns null quietly when user cancels the native Google account picker", async () => {
    const nativeGoogle = {
      configure: jest.fn(),
      hasPlayServices: jest.fn().mockResolvedValue(true),
      signIn: jest.fn().mockResolvedValue({ type: "cancelled", data: null }),
      signOut: jest.fn().mockResolvedValue(null),
    };
    const signInWithIdToken = jest.fn();

    const authenticate = createGoogleSignInHandler({
      platformOs: "android",
      getWebClientId: () => "1017939200000-sampleid.apps.googleusercontent.com",
      getNativeModule: () => nativeGoogle,
      signInWebPopup: jest.fn(),
      signInWithIdToken,
    });

    const result = await authenticate();

    expect(result).toBeNull();
    expect(signInWithIdToken).not.toHaveBeenCalled();
  });

  it("exchanges native Google ID token into a Firebase Auth session via signInWithCredential", async () => {
    const nativeGoogle = {
      configure: jest.fn(),
      hasPlayServices: jest.fn().mockResolvedValue(true),
      signIn: jest.fn().mockResolvedValue({
        type: "success",
        data: { idToken: "firebase-google-id-token-123" },
      }),
      signOut: jest.fn().mockResolvedValue(null),
    };
    const signInWithIdToken = jest.fn().mockResolvedValue(fakeFirebaseUser);

    const authenticate = createGoogleSignInHandler({
      platformOs: "android",
      getWebClientId: () => "1017939200000-sampleid.apps.googleusercontent.com",
      getNativeModule: () => nativeGoogle,
      signInWebPopup: jest.fn(),
      signInWithIdToken,
    });

    const user = await authenticate();

    expect(user).toBe(fakeFirebaseUser);
    expect(nativeGoogle.configure).toHaveBeenCalledWith({
      webClientId: "1017939200000-sampleid.apps.googleusercontent.com",
    });
    expect(nativeGoogle.hasPlayServices).toHaveBeenCalledWith({ showPlayServicesUpdateDialog: true });
    expect(signInWithIdToken).toHaveBeenCalledWith("firebase-google-id-token-123");
  });
});
