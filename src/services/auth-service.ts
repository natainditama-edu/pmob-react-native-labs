import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type Auth,
  type AuthCredential,
  type Unsubscribe,
  type User,
  type UserCredential,
} from "firebase/auth";

import { FIREBASE_AUTH, MISSING_FIREBASE_ENV_KEYS } from "@/config/firebase";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export interface CredentialValidationInput {
  email: string;
  password: string;
  confirmPassword?: string;
  isRegister?: boolean;
}

export type CredentialValidationResult = { valid: true; normalizedEmail: string } | { valid: false; message: string };

export function validateCredentials(input: CredentialValidationInput): CredentialValidationResult {
  const normalizedEmail = input.email.trim().toLowerCase();

  if (normalizedEmail.length === 0) {
    return { valid: false, message: "Alamat email wajib diisi." };
  }

  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return { valid: false, message: "Format alamat email tidak valid." };
  }

  if (input.password.length === 0) {
    return { valid: false, message: "Kata sandi wajib diisi." };
  }

  if (input.isRegister && input.password.length < MIN_PASSWORD_LENGTH) {
    return {
      valid: false,
      message: `Kata sandi minimal harus terdiri dari ${MIN_PASSWORD_LENGTH} karakter.`,
    };
  }

  if (input.isRegister && typeof input.confirmPassword === "string" && input.password !== input.confirmPassword) {
    return { valid: false, message: "Konfirmasi kata sandi tidak cocok." };
  }

  return { valid: true, normalizedEmail };
}

export class AuthDomainError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "AuthDomainError";
    this.code = code;
  }
}

export function mapFirebaseAuthError(error: unknown): string {
  if (error instanceof AuthDomainError) {
    return error.message;
  }

  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
      ? (error as { code: string }).code
      : "";

  switch (code) {
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Email atau kata sandi tidak sesuai. Silakan periksa kembali.";
    case "auth/invalid-email":
      return "Format alamat email tidak valid.";
    case "auth/email-already-in-use":
      return "Alamat email sudah terdaftar. Silakan masuk atau gunakan email lain.";
    case "auth/weak-password":
      return "Kata sandi terlalu lemah. Gunakan minimal 6 karakter.";
    case "auth/user-disabled":
      return "Akun ini telah dinonaktifkan oleh administrator.";
    case "auth/too-many-requests":
      return "Terlalu banyak percobaan gagal. Silakan tunggu beberapa saat sebelum mencoba lagi.";
    case "auth/network-request-failed":
      return "Koneksi jaringan gagal. Periksa sambungan internet Anda.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Proses masuk dengan Google dibatalkan.";
    case "auth/operation-not-allowed":
      return "Metode autentikasi ini belum diaktifkan pada konsol Firebase.";
    default:
      return "Terjadi kendala saat memproses autentikasi. Silakan coba kembali.";
  }
}

export interface AuthServiceDependencies {
  getAuthInstance: () => Auth | null;
  getMissingKeys: () => readonly string[];
  signInEmailFn: (auth: Auth, email: string, password: string) => Promise<UserCredential>;
  createUserEmailFn: (auth: Auth, email: string, password: string) => Promise<UserCredential>;
  sendVerificationFn: (user: User) => Promise<void>;
  googleCredentialFn: (idToken: string) => AuthCredential;
  signInCredentialFn: (auth: Auth, credential: AuthCredential) => Promise<UserCredential>;
  signInGooglePopupFn: (auth: Auth) => Promise<UserCredential>;
  signOutFn: (auth: Auth) => Promise<void>;
  onAuthStateChangedFn: (auth: Auth, listener: (user: User | null) => void) => Unsubscribe;
}

const defaultDeps: AuthServiceDependencies = {
  getAuthInstance: () => FIREBASE_AUTH,
  getMissingKeys: () => MISSING_FIREBASE_ENV_KEYS,
  signInEmailFn: signInWithEmailAndPassword,
  createUserEmailFn: createUserWithEmailAndPassword,
  sendVerificationFn: sendEmailVerification,
  googleCredentialFn: (idToken: string) => GoogleAuthProvider.credential(idToken),
  signInCredentialFn: signInWithCredential,
  signInGooglePopupFn: (auth: Auth) => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    return signInWithPopup(auth, provider);
  },
  signOutFn: signOut,
  onAuthStateChangedFn: onAuthStateChanged,
};

export function createAuthService(deps: AuthServiceDependencies = defaultDeps) {
  const requireAuth = (): Auth => {
    const auth = deps.getAuthInstance();
    if (!auth) {
      const missing = deps.getMissingKeys();
      const detail = missing.length > 0 ? ` (${missing.join(", ")})` : "";
      throw new AuthDomainError(
        "auth/unconfigured",
        `Konfigurasi Firebase belum lengkap di berkas .env.local${detail}.`
      );
    }
    return auth;
  };

  return {
    async signInWithEmail(email: string, password: string): Promise<User> {
      const validation = validateCredentials({ email, password, isRegister: false });
      if (!validation.valid) {
        throw new AuthDomainError("auth/validation", validation.message);
      }

      const auth = requireAuth();
      const credential = await deps.signInEmailFn(auth, validation.normalizedEmail, password);
      return credential.user;
    },

    async registerWithEmail(email: string, password: string, confirmPassword?: string): Promise<User> {
      const validation = validateCredentials({
        email,
        password,
        confirmPassword,
        isRegister: true,
      });
      if (!validation.valid) {
        throw new AuthDomainError("auth/validation", validation.message);
      }

      const auth = requireAuth();
      const credential = await deps.createUserEmailFn(auth, validation.normalizedEmail, password);
      await deps.sendVerificationFn(credential.user).catch(() => {
        // Non-fatal if verification email quota or template is throttled.
      });
      return credential.user;
    },

    async signInWithGoogleIdToken(idToken: string): Promise<User> {
      const trimmedToken = idToken.trim();
      if (!trimmedToken) {
        throw new AuthDomainError("auth/missing-id-token", "Token autentikasi Google tidak ditemukan.");
      }

      const auth = requireAuth();
      const credential = deps.googleCredentialFn(trimmedToken);
      const result = await deps.signInCredentialFn(auth, credential);
      return result.user;
    },

    async signInWithGoogleWebPopup(): Promise<User> {
      const auth = requireAuth();
      const result = await deps.signInGooglePopupFn(auth);
      return result.user;
    },

    async signOutUser(): Promise<void> {
      const auth = requireAuth();
      await deps.signOutFn(auth);
    },

    subscribeToAuthChanges(listener: (user: User | null) => void): Unsubscribe {
      const auth = deps.getAuthInstance();
      if (!auth) {
        listener(null);
        return () => {};
      }
      return deps.onAuthStateChangedFn(auth, listener);
    },
  };
}

export const authService = createAuthService();
