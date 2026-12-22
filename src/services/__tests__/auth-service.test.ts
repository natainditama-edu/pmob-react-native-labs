import { createAuthService, mapFirebaseAuthError, validateCredentials } from "@/services/auth-service";

describe("validateCredentials", () => {
  it("rejects blank or malformed email addresses", () => {
    expect(validateCredentials({ email: "   ", password: "password123" })).toEqual({
      valid: false,
      message: "Alamat email wajib diisi.",
    });

    expect(validateCredentials({ email: "bukan-email", password: "password123" })).toEqual({
      valid: false,
      message: "Format alamat email tidak valid.",
    });
  });

  it("enforces minimum password length and matching confirmation during registration", () => {
    expect(validateCredentials({ email: "mhs@primakara.ac.id", password: "123", isRegister: true })).toEqual({
      valid: false,
      message: "Kata sandi minimal harus terdiri dari 6 karakter.",
    });

    expect(
      validateCredentials({
        email: "mhs@primakara.ac.id",
        password: "password123",
        confirmPassword: "password999",
        isRegister: true,
      })
    ).toEqual({
      valid: false,
      message: "Konfirmasi kata sandi tidak cocok.",
    });
  });

  it("normalizes trimmed lowercase email when valid", () => {
    const res = validateCredentials({
      email: "  Mahasiswa@Primakara.ac.id ",
      password: "password123",
      confirmPassword: "password123",
      isRegister: true,
    });

    expect(res).toEqual({
      valid: true,
      normalizedEmail: "mahasiswa@primakara.ac.id",
    });
  });
});

describe("mapFirebaseAuthError", () => {
  it("maps known Firebase error codes into safe localized messages without leaking internals", () => {
    expect(mapFirebaseAuthError({ code: "auth/invalid-credential" })).toBe(
      "Email atau kata sandi tidak sesuai. Silakan periksa kembali."
    );
    expect(mapFirebaseAuthError({ code: "auth/email-already-in-use" })).toBe(
      "Alamat email sudah terdaftar. Silakan masuk atau gunakan email lain."
    );
    expect(mapFirebaseAuthError({ code: "auth/too-many-requests" })).toBe(
      "Terlalu banyak percobaan gagal. Silakan tunggu beberapa saat sebelum mencoba lagi."
    );
    expect(mapFirebaseAuthError(new Error("Internal SDK stack trace"))).toBe(
      "Terjadi kendala saat memproses autentikasi. Silakan coba kembali."
    );
  });
});

describe("createAuthService", () => {
  function createMockDeps(isConfigured = true) {
    const fakeUser = { uid: "uid-001", email: "mahasiswa@primakara.ac.id", emailVerified: false } as any;
    return {
      fakeUser,
      deps: {
        getAuthInstance: () => (isConfigured ? ({ currentUser: fakeUser } as any) : null),
        getMissingKeys: () => (isConfigured ? [] : ["EXPO_PUBLIC_FIREBASE_API_KEY"]),
        signInEmailFn: jest.fn().mockResolvedValue({ user: fakeUser }),
        createUserEmailFn: jest.fn().mockResolvedValue({ user: fakeUser }),
        sendVerificationFn: jest.fn().mockResolvedValue(undefined),
        googleCredentialFn: jest.fn((idToken: string) => ({ providerId: "google.com", idToken }) as any),
        signInCredentialFn: jest.fn().mockResolvedValue({ user: fakeUser }),
        signInGooglePopupFn: jest.fn().mockResolvedValue({ user: fakeUser }),
        signOutFn: jest.fn().mockResolvedValue(undefined),
        onAuthStateChangedFn: jest.fn((_auth: unknown, cb: (user: any) => void) => {
          cb(fakeUser);
          return () => {};
        }),
      },
    };
  }

  it("blocks network authentication gracefully when Firebase env is unconfigured", async () => {
    const { deps } = createMockDeps(false);
    const service = createAuthService(deps);

    await expect(service.signInWithEmail("mhs@primakara.ac.id", "secret123")).rejects.toThrow(
      /Konfigurasi Firebase belum lengkap/
    );
    expect(deps.signInEmailFn).not.toHaveBeenCalled();
  });

  it("normalizes email and calls signInWithEmailAndPassword on login", async () => {
    const { deps, fakeUser } = createMockDeps(true);
    const service = createAuthService(deps);

    const user = await service.signInWithEmail("  Mahasiswa@Primakara.ac.id ", "secret123");

    expect(user).toBe(fakeUser);
    expect(deps.signInEmailFn).toHaveBeenCalledWith(expect.anything(), "mahasiswa@primakara.ac.id", "secret123");
  });

  it("registers user and dispatches verification email", async () => {
    const { deps, fakeUser } = createMockDeps(true);
    const service = createAuthService(deps);

    const user = await service.registerWithEmail("mhs@primakara.ac.id", "secret123", "secret123");

    expect(user).toBe(fakeUser);
    expect(deps.createUserEmailFn).toHaveBeenCalledWith(expect.anything(), "mhs@primakara.ac.id", "secret123");
    expect(deps.sendVerificationFn).toHaveBeenCalledWith(fakeUser);
  });

  it("exchanges Google OAuth idToken for a Firebase session", async () => {
    const { deps, fakeUser } = createMockDeps(true);
    const service = createAuthService(deps);

    const user = await service.signInWithGoogleIdToken("google-id-token-xyz");

    expect(user).toBe(fakeUser);
    expect(deps.googleCredentialFn).toHaveBeenCalledWith("google-id-token-xyz");
    expect(deps.signInCredentialFn).toHaveBeenCalledTimes(1);
  });
});
