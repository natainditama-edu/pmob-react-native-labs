import { resolveGoogleRedirectUri, resolvePlatformGoogleClientId } from "@/services/google-oauth";

describe("google-oauth configuration helpers", () => {
  it("constructs reversed Google client scheme URI for native OAuth client IDs", () => {
    const clientId = "1017939200000-abcdef123456.apps.googleusercontent.com";
    expect(resolveGoogleRedirectUri(clientId)).toBe(
      "com.googleusercontent.apps.1017939200000-abcdef123456:/oauthredirect"
    );
  });

  it("falls back to app custom scheme redirect URI for custom client IDs", () => {
    const uri = resolveGoogleRedirectUri("custom-client-id");
    expect(uri).toContain("oauthredirect");
  });

  it("falls back to webClientId when platform-specific clientId is omitted", () => {
    const resolved = resolvePlatformGoogleClientId({
      webClientId: "web-id.apps.googleusercontent.com",
      androidClientId: undefined,
      iosClientId: undefined,
      hasNativeClientIds: true,
    });
    expect(resolved).toBe("web-id.apps.googleusercontent.com");
  });
});
