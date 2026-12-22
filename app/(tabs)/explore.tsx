import { Text, useTheme, View } from "@tamagui/core";
import { usePathname, useRouter, useSegments, type Href } from "expo-router";
import { sendEmailVerification } from "firebase/auth";
import React, { useState } from "react";
import { ActivityIndicator, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { useAuth } from "@/providers/auth-provider";
import { mapFirebaseAuthError } from "@/services/auth-service";

type ActiveTask = "idle" | "verify" | "sync" | "logout";

export default function ExploreScreen() {
  const { user, refreshUser, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const segments = useSegments();
  const theme = useTheme();

  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [activeTask, setActiveTask] = useState<ActiveTask>("idle");

  const isBusy = activeTask !== "idle";
  const needsEmailVerification = Boolean(user && !user.emailVerified);
  const storageMechanism =
    Platform.OS === "web" ? "Penyimpanan Lokal Peramban" : "Expo SecureStore (Keychain / Keystore)";

  const handleResendVerification = async () => {
    if (!user || isBusy) {
      return;
    }
    setActiveTask("verify");
    setStatusNotice(null);
    try {
      await sendEmailVerification(user);
      setStatusNotice("Berhasil: Tautan verifikasi baru telah dikirim ke alamat email Anda.");
    } catch (error) {
      setStatusNotice(`Gagal mengirim verifikasi: ${mapFirebaseAuthError(error)}`);
    } finally {
      setActiveTask("idle");
    }
  };

  const handleReloadProfile = async () => {
    if (isBusy) {
      return;
    }
    setActiveTask("sync");
    setStatusNotice(null);
    try {
      await refreshUser();
      setStatusNotice("Berhasil: Data sesi pengguna telah diperbarui dari server Firebase.");
    } catch (error) {
      setStatusNotice(`Gagal menyinkronkan sesi: ${mapFirebaseAuthError(error)}`);
    } finally {
      setActiveTask("idle");
    }
  };

  const handleSignOut = async () => {
    if (isBusy) {
      return;
    }
    setActiveTask("logout");
    setStatusNotice(null);
    try {
      await signOut();
    } catch (error) {
      setStatusNotice(`Gagal keluar: ${mapFirebaseAuthError(error)}`);
    } finally {
      setActiveTask("idle");
    }
  };

  if (!user) {
    return (
      <View flex={1} backgroundColor="$background">
        <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1 }}>
          <View flex={1} justifyContent="center" paddingHorizontal="$5" maxWidth={480} width="100%" alignSelf="center" gap="$3">
            <Text fontSize="$6" fontWeight="bold" color="$color" accessibilityRole="header">
              Sesi Belum Tersedia
            </Text>
            <Text fontSize="$3" color="$color11">
              Masuk terlebih dahulu untuk melihat rincian penyimpanan sesi dan rute terproteksi.
            </Text>
            <Button
              minHeight={48}
              borderRadius="$3"
              fontWeight="600"
              color="$background"
              backgroundColor="$color"
              borderWidth={1}
              borderColor="$color"
              cursor="pointer"
              onPress={() => router.replace("/login" as Href)}
            >
              Buka Halaman Login
            </Button>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View flex={1} backgroundColor="$background">
      <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1 }}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 36 }}
          showsVerticalScrollIndicator={false}
        >
          <View width="100%" maxWidth={480} alignSelf="center" gap="$5">
            <View gap="$1.5">
              <Text fontSize="$8" fontWeight="bold" color="$color" accessibilityRole="header">
                Tugas Mandiri
              </Text>
              <Text fontSize="$3" color="$color11">
                Modul V: Koneksi Firebase dengan React Native (Expo)
              </Text>
            </View>

            {statusNotice && (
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
                  {statusNotice}
                </Text>
              </View>
            )}

            <View
              padding="$4"
              borderWidth={1}
              borderRadius="$3"
              borderColor="$color9"
              backgroundColor="$color1"
              gap="$3"
            >
              <View gap="$1">
                <Text fontSize="$4" fontWeight="bold" color="$color">
                  Penyimpanan Sesi &amp; Status Rute
                </Text>
                <Text fontSize="$2" color="$color11">
                  Aplikasi menyimpan token sesi di penyimpanan terenkripsi perangkat dan membaca konfigurasi dari berkas .env.
                </Text>
              </View>

              <View borderTopWidth={1} borderColor="$color5" paddingTop="$2.5" gap="$1">
                <Text fontSize="$2" color="$color10">
                  Media Persistensi Sesi
                </Text>
                <Text fontSize="$3" fontWeight="600" color="$color">
                  {storageMechanism}
                </Text>
              </View>

              <View borderTopWidth={1} borderColor="$color5" paddingTop="$2.5" gap="$1">
                <Text fontSize="$2" color="$color10">
                  Rute Aktif
                </Text>
                <Text fontSize="$3" fontWeight="600" color="$color">
                  {pathname} ({segments.join(" / ") || "(tabs)"})
                </Text>
              </View>

              <View borderTopWidth={1} borderColor="$color5" paddingTop="$2.5" gap="$1">
                <Text fontSize="$2" color="$color10">
                  Verifikasi Email
                </Text>
                <Text fontSize="$3" fontWeight="600" color="$color">
                  {user.emailVerified ? "Sudah Terverifikasi" : "Menunggu Verifikasi"}
                </Text>
              </View>
            </View>

            <View borderTopWidth={1} borderColor="$color5" paddingTop="$4" gap="$3">
              <Text fontSize="$4" fontWeight="bold" color="$color">
                Kontrol Verifikasi &amp; Navigasi Sesi
              </Text>
              <Text fontSize="$2" color="$color11">
                Kelola status verifikasi akun, periksa metadata pengguna, atau uji pengalihan listener onAuthStateChanged saat keluar.
              </Text>

              {needsEmailVerification && (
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
                  onPress={handleResendVerification}
                >
                  {activeTask === "verify" ? (
                    <View flexDirection="row" alignItems="center" gap="$2">
                      <ActivityIndicator size="small" color={theme.background.val} />
                      <Text fontSize="$3" fontWeight="600" color="$background">
                        Mengirim tautan verifikasi...
                      </Text>
                    </View>
                  ) : (
                    "Kirim Ulang Email Verifikasi"
                  )}
                </Button>
              )}

              <Button
                minHeight={48}
                borderRadius="$3"
                fontWeight="600"
                color={needsEmailVerification ? "$color" : "$background"}
                backgroundColor={needsEmailVerification ? "$color1" : "$color"}
                borderWidth={1}
                borderColor={needsEmailVerification ? "$color9" : "$color"}
                cursor={isBusy ? "not-allowed" : "pointer"}
                hoverStyle={needsEmailVerification ? { backgroundColor: "$color2" } : { opacity: 0.9 }}
                pressStyle={needsEmailVerification ? { backgroundColor: "$color3" } : { opacity: 0.8 }}
                focusStyle={{ borderColor: "$color", borderWidth: 2 }}
                disabled={isBusy}
                opacity={isBusy ? 0.65 : 1}
                onPress={() => router.push("/details" as Href)}
              >
                Buka Rincian Sesi Lengkap
              </Button>

              <Button
                minHeight={48}
                borderRadius="$3"
                fontWeight="600"
                color="$color"
                backgroundColor="$color1"
                borderWidth={1}
                borderColor="$color9"
                cursor={isBusy ? "not-allowed" : "pointer"}
                hoverStyle={{ backgroundColor: "$color2" }}
                pressStyle={{ backgroundColor: "$color3" }}
                focusStyle={{ borderColor: "$color", borderWidth: 2 }}
                disabled={isBusy}
                opacity={isBusy ? 0.65 : 1}
                onPress={handleReloadProfile}
              >
                {activeTask === "sync" ? (
                  <View flexDirection="row" alignItems="center" gap="$2">
                    <ActivityIndicator size="small" color={theme.color.val} />
                    <Text fontSize="$3" fontWeight="600" color="$color">
                      Menyinkronkan data sesi...
                    </Text>
                  </View>
                ) : (
                  "Sinkronkan Status Akun"
                )}
              </Button>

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
                onPress={handleSignOut}
              >
                {activeTask === "logout" ? (
                  <View flexDirection="row" alignItems="center" gap="$2">
                    <ActivityIndicator size="small" color={theme.color.val} />
                    <Text fontSize="$3" fontWeight="600" color="$color">
                      Mengakhiri sesi...
                    </Text>
                  </View>
                ) : (
                  "Keluar dan Kembali ke Login"
                )}
              </Button>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
