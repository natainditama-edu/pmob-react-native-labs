import { Text, useTheme, View } from "@tamagui/core";
import { Link, type Href } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { FirebaseConfigBanner } from "@/components/firebase-config-banner";
import { GoogleMark } from "@/components/icons";
import { Input } from "@/components/input";
import { useAuth } from "@/providers/auth-provider";
import { authService, mapFirebaseAuthError } from "@/services/auth-service";
import { authenticateWithGoogle } from "@/services/google-oauth";

type ActiveAction = "idle" | "register" | "google";

export default function RegisterScreen() {
  const { isConfigured, missingEnvKeys } = useAuth();
  const theme = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [activeAction, setActiveAction] = useState<ActiveAction>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isBusy = activeAction !== "idle";

  const handleRegister = async () => {
    if (isBusy) {
      return;
    }
    setErrorMessage(null);
    setActiveAction("register");
    try {
      await authService.registerWithEmail(email, password, confirmPassword);
      if (Platform.OS !== "web") {
        Alert.alert(
          "Registrasi Berhasil",
          "Akun berhasil dibuat. Silakan periksa kotak masuk email Anda untuk tautan verifikasi."
        );
      }
    } catch (error) {
      setErrorMessage(mapFirebaseAuthError(error));
    } finally {
      setActiveAction("idle");
    }
  };

  const handleGoogleRegister = async () => {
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
                  Daftar Akun Baru
                </Text>
                <Text fontSize="$3" color="$color11">
                  Daftarkan akun menggunakan Email/Password atau hubungkan langsung melalui Google.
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
                    accessibilityLabel="Alamat Email Registrasi"
                  />
                </View>

                <View gap="$1.5">
                  <View flexDirection="row" justifyContent="space-between" alignItems="center">
                    <Text fontSize="$2" fontWeight="600" color="$color">
                      Kata Sandi Baru (min. 6 karakter)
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
                    placeholder="Minimal 6 karakter"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="newPassword"
                    disabled={isBusy}
                    minHeight={46}
                    borderColor="$color8"
                    backgroundColor="$color2"
                    color="$color"
                    placeholderTextColor="$color10"
                    accessibilityLabel="Kata Sandi Baru"
                  />
                </View>

                <View gap="$1.5">
                  <Text fontSize="$2" fontWeight="600" color="$color">
                    Konfirmasi Kata Sandi
                  </Text>
                  <Input
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Ulangi kata sandi baru"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="newPassword"
                    disabled={isBusy}
                    minHeight={46}
                    borderColor="$color8"
                    backgroundColor="$color2"
                    color="$color"
                    placeholderTextColor="$color10"
                    onSubmitEditing={handleRegister}
                    accessibilityLabel="Konfirmasi Kata Sandi"
                  />
                </View>

                <Button
                  minHeight={46}
                  fontWeight="600"
                  color="$background"
                  backgroundColor="$color"
                  disabled={isBusy}
                  opacity={isBusy ? 0.65 : 1}
                  onPress={handleRegister}
                  accessibilityLabel="Daftar Akun"
                >
                  {activeAction === "register" ? (
                    <ActivityIndicator size="small" color={theme.background.val} />
                  ) : (
                    "Daftar Akun"
                  )}
                </Button>

                <View flexDirection="row" alignItems="center" gap="$3" marginVertical="$1">
                  <View flex={1} height={1} backgroundColor="$color5" />
                  <Text fontSize="$2" color="$color10">
                    atau daftar dengan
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
                  onPress={handleGoogleRegister}
                  icon={activeAction === "google" ? undefined : <GoogleMark size={18} color="$color" />}
                  accessibilityLabel="Daftar dengan Google"
                >
                  {activeAction === "google" ? (
                    <ActivityIndicator size="small" color={theme.color.val} />
                  ) : (
                    "Daftar dengan Google"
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
                  Sudah memiliki akun terdaftar?
                </Text>
                <Link href={"/login" as Href} asChild>
                  <Button minHeight={46} fontWeight="600" color="$color" backgroundColor="$color4" disabled={isBusy}>
                    Kembali ke Halaman Login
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
