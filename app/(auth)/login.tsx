import { Text, useTheme, View } from "@tamagui/core";
import { Link, type Href } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { FirebaseConfigBanner } from "@/components/firebase-config-banner";
import { GoogleMark } from "@/components/icons";
import { Input } from "@/components/input";
import { useAuth } from "@/providers/auth-provider";
import { authService, mapFirebaseAuthError } from "@/services/auth-service";
import { authenticateWithGoogle } from "@/services/google-oauth";

type ActiveAction = "idle" | "email" | "google";

export default function LoginScreen() {
  const { isConfigured, missingEnvKeys } = useAuth();
  const theme = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [activeAction, setActiveAction] = useState<ActiveAction>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isBusy = activeAction !== "idle";

  const handleEmailSignIn = async () => {
    if (isBusy) {
      return;
    }
    setErrorMessage(null);
    setActiveAction("email");
    try {
      await authService.signInWithEmail(email, password);
    } catch (error) {
      setErrorMessage(mapFirebaseAuthError(error));
    } finally {
      setActiveAction("idle");
    }
  };

  const handleGoogleSignIn = async () => {
    if (isBusy) {
      return;
    }
    setErrorMessage(null);
    setActiveAction("google");
    try {
      await authenticateWithGoogle();
    } catch (error) {
      setErrorMessage(mapFirebaseAuthError(error));
    } finally {
      setActiveAction("idle");
    }
  };

  return (
    <View flex={1} backgroundColor="$background">
      <SafeAreaView edges={["top", "left", "right", "bottom"]} style={{ flex: 1 }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              paddingHorizontal: 24,
              paddingVertical: 36,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View width="100%" maxWidth={440} alignSelf="center" gap="$4">
              <View gap="$1.5">
                <Text fontSize="$2" fontWeight="600" color="$color10">
                  Modul V • Firebase Authentication
                </Text>
                <Text fontSize="$8" fontWeight="bold" color="$color">
                  Masuk ke Akun
                </Text>
                <Text fontSize="$3" color="$color11">
                  Masuk menggunakan kredensial Email dan Kata Sandi atau akun Google OAuth 2.0.
                </Text>
              </View>

              {!isConfigured && <FirebaseConfigBanner missingKeys={missingEnvKeys} />}

              <View
                gap="$3.5"
                padding="$4"
                borderWidth={1}
                borderRadius="$3"
                borderColor="$color5"
                backgroundColor="$color1"
              >
                {errorMessage && (
                  <View
                    padding="$3"
                    borderRadius="$3"
                    borderWidth={1}
                    borderColor="$color8"
                    backgroundColor="$color3"
                    accessibilityRole="alert"
                    accessibilityLiveRegion="polite"
                  >
                    <Text fontSize="$2" fontWeight="600" color="$color">
                      Perhatian: {errorMessage}
                    </Text>
                  </View>
                )}

                <View gap="$1.5">
                  <Text fontSize="$2" fontWeight="600" color="$color">
                    Alamat Email
                  </Text>
                  <Input
                    value={email}
                    onChangeText={setEmail}
                    placeholder="nama@primakara.ac.id"
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    autoComplete="email"
                    disabled={isBusy}
                    minHeight={46}
                    borderColor="$color8"
                    backgroundColor="$color2"
                    color="$color"
                    placeholderTextColor="$color10"
                    accessibilityLabel="Alamat Email"
                  />
                </View>

                <View gap="$1.5">
                  <View flexDirection="row" justifyContent="space-between" alignItems="center">
                    <Text fontSize="$2" fontWeight="600" color="$color">
                      Kata Sandi
                    </Text>
                    <Pressable
                      onPress={() => setShowPassword((prev) => !prev)}
                      accessibilityRole="button"
                      accessibilityLabel={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                      style={{ minHeight: 32, justifyContent: "center" }}
                    >
                      <Text fontSize="$2" fontWeight="600" color="$color11">
                        {showPassword ? "Sembunyikan" : "Tampilkan"}
                      </Text>
                    </Pressable>
                  </View>
                  <Input
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Masukkan kata sandi"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="password"
                    autoComplete="password"
                    disabled={isBusy}
                    minHeight={46}
                    borderColor="$color8"
                    backgroundColor="$color2"
                    color="$color"
                    placeholderTextColor="$color10"
                    onSubmitEditing={handleEmailSignIn}
                    accessibilityLabel="Kata Sandi"
                  />
                </View>

                <Button
                  minHeight={46}
                  fontWeight="600"
                  color="$background"
                  backgroundColor="$color"
                  disabled={isBusy}
                  opacity={isBusy ? 0.65 : 1}
                  onPress={handleEmailSignIn}
                  accessibilityLabel="Masuk dengan Email"
                >
                  {activeAction === "email" ? (
                    <ActivityIndicator size="small" color={theme.background.val} />
                  ) : (
                    "Masuk dengan Email"
                  )}
                </Button>

                <View flexDirection="row" alignItems="center" gap="$3" marginVertical="$1">
                  <View flex={1} height={1} backgroundColor="$color5" />
                  <Text fontSize="$2" color="$color10">
                    atau metode lain
                  </Text>
                  <View flex={1} height={1} backgroundColor="$color5" />
                </View>

                <Button
                  minHeight={46}
                  fontWeight="600"
                  color="$color"
                  backgroundColor="$color2"
                  borderWidth={1}
                  borderColor="$color8"
                  disabled={isBusy}
                  opacity={isBusy ? 0.65 : 1}
                  onPress={handleGoogleSignIn}
                  icon={activeAction === "google" ? undefined : <GoogleMark size={18} color="$color" />}
                  accessibilityLabel="Masuk dengan Google"
                >
                  {activeAction === "google" ? (
                    <ActivityIndicator size="small" color={theme.color.val} />
                  ) : (
                    "Lanjutkan dengan Google"
                  )}
                </Button>
              </View>

              <View
                padding="$4"
                borderWidth={1}
                borderRadius="$3"
                borderColor="$color5"
                backgroundColor="$color1"
                gap="$2.5"
              >
                <Text fontSize="$2" color="$color11">
                  Belum memiliki akun untuk praktikum ini?
                </Text>
                <Link href={"/register" as Href} asChild>
                  <Button minHeight={46} fontWeight="600" color="$color" backgroundColor="$color4" disabled={isBusy}>
                    Buat Akun Baru (Register)
                  </Button>
                </Link>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
