import type { User } from "firebase/auth";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { IS_FIREBASE_CONFIGURED, MISSING_FIREBASE_ENV_KEYS } from "@/config/firebase";
import type { FirebaseEnvKey } from "@/config/firebase-env";
import { authService } from "@/services/auth-service";
import { signOutGoogleSession } from "@/services/google-oauth";

export interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isConfigured: boolean;
  missingEnvKeys: readonly FirebaseEnvKey[];
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(IS_FIREBASE_CONFIGURED);
  const [, setRevision] = useState(0);

  useEffect(() => {
    const unsubscribe = authService.subscribeToAuthChanges((nextUser) => {
      setUser(nextUser);
      setIsLoading(false);
    });
    return unsubscribe;
  }, []);

  const refreshUser = useCallback(async () => {
    if (!user) {
      return;
    }
    await user.reload();
    // Firebase mutates properties on the existing User instance in-place on reload().
    setRevision((count) => count + 1);
  }, [user]);

  const signOut = useCallback(async () => {
    await signOutGoogleSession();
    await authService.signOutUser();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isConfigured: IS_FIREBASE_CONFIGURED,
      missingEnvKeys: MISSING_FIREBASE_ENV_KEYS,
      refreshUser,
      signOut,
    }),
    [user, isLoading, refreshUser, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
