import { Text, useTheme, View } from "@tamagui/core";
import { Link, type Href } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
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
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const isBusy = activeAction !== "idle";

  const handleRegister = async () => {
    if (isBusy) {
      return;
    }
    setErrorMessage(null);
    setStatusMessage(null);
    setActiveAction("register");
    try {
      await authService.registerWithEmail(email, password, confirmPassword);
      const verificationNotice =
        "Akun berhasil dibuat. Periksa kotak masuk email Anda untuk membuka tautan verifikasi.";
      setStatusMessage(verificationNotice);
      if (Platform.OS !== "web") {
        Alert.alert("Registrasi Berhasil", verificationNotice);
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
    setStatusMessage(null);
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
              paddingHorizontal: 20,
              paddingVertical: 32,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View width="100%" maxWidth={440} alignSelf="center" gap="$5">
              <View gap="$1.5">
                <Text fontSize="$8" fontWeight="bold" color="$color" accessibilityRole="header">
                  Daftar Akun Baru
                </Text>
                <Text fontSize="$3" color="$color11">
                  Daftarkan email aktif untuk menerima tautan verifikasi otomatis, atau masuk melalui Google.
                </Text>
              </View>

              {!isConfigured && <FirebaseConfigBanner missingKeys={missingEnvKeys} />}

              <View
                gap="$3.5"
                padding="$4"
                borderWidth={1}
                borderRadius="$3"
                borderColor="$color9"
                backgroundColor="$color1"
              >
                {errorMessage && (
                  <View
                    padding="$3"
                    borderRadius="$2"
                    borderWidth={1}
                    borderColor="$color9"
                    backgroundColor="$color2"
                    accessibilityRole="alert"
                    accessibilityLiveRegion="polite"
                  >
                    <Text fontSize="$2" fontWeight="600" color="$color">
                      Gagal mendaftar: {errorMessage}
                    </Text>
                  </View>
                )}

                {statusMessage && (
                  <View
                    padding="$3"
                    borderRadius="$2"
                    borderWidth={1}
                    borderColor="$color9"
                    backgroundColor="$color2"
                    accessibilityRole="alert"
                    accessibilityLiveRegion="polite"
                  >
                    <Text fontSize="$2" fontWeight="600" color="$color">
                      Berhasil: {statusMessage}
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
                    placeholder="email@mahasiswa.ac.id"
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    autoComplete="email"
                    disabled={isBusy}
                    minHeight={48}
                    borderRadius="$2"
                    borderColor="$color9"
                    backgroundColor="$color2"
                    color="$color"
                    placeholderTextColor="$color10"
                    focusStyle={{ borderColor: "$color", borderWidth: 2 }}
                    accessibilityLabel="Alamat Email Registrasi"
                  />
                </View>

                <View gap="$1.5">
                  <View flexDirection="row" justifyContent="space-between" alignItems="center" gap="$2">
                    <Text fontSize="$2" fontWeight="600" color="$color">
                      Kata Sandi Baru
                    </Text>
                    <Button
                      minHeight={44}
                      minWidth={44}
                      paddingHorizontal="$2.5"
                      borderRadius="$2"
                      backgroundColor="transparent"
                      borderWidth={1}
                      borderColor="$color9"
                      color="$color"
                      fontSize="$2"
                      fontWeight="600"
                      cursor={isBusy ? "not-allowed" : "pointer"}
                      hoverStyle={{ backgroundColor: "$color2" }}
                      pressStyle={{ backgroundColor: "$color3" }}
                      focusStyle={{ borderColor: "$color", borderWidth: 2 }}
                      disabled={isBusy}
                      opacity={isBusy ? 0.55 : 1}
                      onPress={() => setShowPassword((prev) => !prev)}
                      accessibilityLabel={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    >
                      {showPassword ? "Sembunyikan" : "Tampilkan"}
                    </Button>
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
                    minHeight={48}
                    borderRadius="$2"
                    borderColor="$color9"
                    backgroundColor="$color2"
                    color="$color"
                    placeholderTextColor="$color10"
                    focusStyle={{ borderColor: "$color", borderWidth: 2 }}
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
                    placeholder="Ketik ulang kata sandi"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="newPassword"
                    disabled={isBusy}
                    minHeight={48}
                    borderRadius="$2"
                    borderColor="$color9"
                    backgroundColor="$color2"
                    color="$color"
                    placeholderTextColor="$color10"
                    focusStyle={{ borderColor: "$color", borderWidth: 2 }}
                    onSubmitEditing={handleRegister}
                    accessibilityLabel="Konfirmasi Kata Sandi"
                  />
                </View>

                <View gap="$3" marginTop="$1">
                  <Button
                    minHeight={48}
                    borderRadius="$3"
                    fontWeight="600"
                    color="$background"
                    backgroundColor="$color"
                    borderWidth={1}
                    borderColor="$color"
                    cursor={isBusy ? "not-allowed" : "pointer"}
                    hoverStyle={{ opacity: 0.9 }}
                    pressStyle={{ opacity: 0.8 }}
                    focusStyle={{ borderColor: "$color", borderWidth: 2 }}
                    disabled={isBusy}
                    opacity={isBusy ? 0.65 : 1}
                    onPress={handleRegister}
                    accessibilityLabel="Buat Akun"
                  >
                    {activeAction === "register" ? (
                      <View flexDirection="row" alignItems="center" gap="$2">
                        <ActivityIndicator size="small" color={theme.background.val} />
                        <Text fontSize="$3" fontWeight="600" color="$background">
                          Mendaftarkan akun...
                        </Text>
                      </View>
                    ) : (
                      "Buat Akun"
                    )}
                  </Button>

                  <View flexDirection="row" alignItems="center" gap="$3">
                    <View flex={1} height={1} backgroundColor="$color5" />
                    <Text fontSize="$2" color="$color10">
                      atau
                    </Text>
                    <View flex={1} height={1} backgroundColor="$color5" />
                  </View>

                  <Button
                    minHeight={48}
                    borderRadius="$3"
                    fontWeight="600"
                    color="$color"
                    backgroundColor="$color2"
                    borderWidth={1}
                    borderColor="$color9"
                    cursor={isBusy ? "not-allowed" : "pointer"}
                    hoverStyle={{ backgroundColor: "$color3" }}
                    pressStyle={{ backgroundColor: "$color4" }}
                    focusStyle={{ borderColor: "$color", borderWidth: 2 }}
                    disabled={isBusy}
                    opacity={isBusy ? 0.65 : 1}
                    onPress={handleGoogleRegister}
                    icon={activeAction === "google" ? undefined : <GoogleMark size={18} color="$color" />}
                    accessibilityLabel="Daftar dengan Google"
                  >
                    {activeAction === "google" ? (
                      <View flexDirection="row" alignItems="center" gap="$2">
                        <ActivityIndicator size="small" color={theme.color.val} />
                        <Text fontSize="$3" fontWeight="600" color="$color">
                          Menghubungkan akun Google...
                        </Text>
                      </View>
                    ) : (
                      "Daftar dengan Google"
                    )}
                  </Button>
                </View>
              </View>

              <View borderTopWidth={1} borderColor="$color5" paddingTop="$4" gap="$2.5">
                <Text fontSize="$2" color="$color11">
                  Sudah memiliki akun terdaftar?
                </Text>
                <Link href={"/login" as Href} asChild>
                  <Button
                    minHeight={48}
                    borderRadius="$3"
                    fontWeight="600"
                    color="$color"
                    backgroundColor="transparent"
                    borderWidth={1}
                    borderColor="$color9"
                    cursor={isBusy ? "not-allowed" : "pointer"}
                    hoverStyle={{ backgroundColor: "$color2" }}
                    pressStyle={{ backgroundColor: "$color3" }}
                    focusStyle={{ borderColor: "$color", borderWidth: 2 }}
                    disabled={isBusy}
                    opacity={isBusy ? 0.65 : 1}
                  >
                    Masuk ke Akun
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
