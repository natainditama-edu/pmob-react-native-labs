import { Text, useTheme, View } from "@tamagui/core";
import { usePathname, useRouter, useSegments, type Href } from "expo-router";
import { sendEmailVerification } from "firebase/auth";
import React, { useState } from "react";
import { ActivityIndicator, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { useAuth } from "@/providers/auth-provider";
import { mapFirebaseAuthError } from "@/services/auth-service";

export default function ExploreScreen() {
  const { user, refreshUser, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const segments = useSegments();
  const theme = useTheme();

  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const storageMechanism =
    Platform.OS === "web" ? "Browser Local Persistence" : "Expo SecureStore (Keychain / Keystore)";

  const handleResendVerification = async () => {
    if (!user || isBusy) {
      return;
    }
    setIsBusy(true);
    setStatusNotice(null);
    try {
      await sendEmailVerification(user);
      setStatusNotice("Informasi: Tautan verifikasi baru telah dikirimkan ke alamat email Anda.");
    } catch (error) {
      setStatusNotice(`Perhatian: ${mapFirebaseAuthError(error)}`);
    } finally {
      setIsBusy(false);
    }
  };

  const handleReloadProfile = async () => {
    if (isBusy) {
      return;
    }
    setIsBusy(true);
    setStatusNotice(null);
    try {
      await refreshUser();
      setStatusNotice("Informasi: Data sesi pengguna berhasil disinkronkan dari server Firebase.");
    } catch (error) {
      setStatusNotice(`Perhatian: ${mapFirebaseAuthError(error)}`);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <View flex={1} backgroundColor="$background">
      <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1 }}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 48 }}
          showsVerticalScrollIndicator={false}
        >
          <View width="100%" maxWidth={480} alignSelf="center">
            <View marginBottom="$4" gap="$1">
              <Text fontSize="$8" fontWeight="bold" color="$color">
                Tugas Mandiri
              </Text>
              <Text fontSize="$3" color="$color11">
                Modul V: Koneksi Firebase dengan React Native (Expo)
              </Text>
            </View>

            <View gap="$4">
              {statusNotice && (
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
                    {statusNotice}
                  </Text>
                </View>
              )}

              <View
                gap="$2.5"
                padding="$4"
                borderWidth={1}
                borderRadius="$3"
                borderColor="$color5"
                backgroundColor="$color1"
              >
                <Text fontSize="$4" fontWeight="bold" color="$color">
                  Status Sesi &amp; Penyimpanan Terenkripsi
                </Text>
                <Text fontSize="$2" color="$color11">
                  Token sesi Firebase disimpan terenkripsi tanpa mengekspos kunci rahasia di kode sumber.
                </Text>

                <View
                  padding="$3"
                  borderRadius="$3"
                  borderWidth={1}
                  borderColor="$color5"
                  backgroundColor="$color2"
                  gap="$1.5"
                >
                  <Text fontSize="$2" color="$color10">
                    Media Persistensi Sesi:
                  </Text>
                  <Text fontSize="$3" fontWeight="bold" color="$color">
                    {storageMechanism}
                  </Text>
                  <Text fontSize="$2" color="$color10" marginTop="$1">
                    Rute Aktif: {pathname} ({segments.join(" / ") || "(tabs)"})
                  </Text>
                </View>

                {!user?.emailVerified && (
                  <Button
                    minHeight={46}
                    fontWeight="600"
                    color="$background"
                    backgroundColor="$color"
                    disabled={isBusy}
                    onPress={handleResendVerification}
                  >
                    {isBusy ? (
                      <ActivityIndicator size="small" color={theme.background.val} />
                    ) : (
                      "Kirim Ulang Email Verifikasi"
                    )}
                  </Button>
                )}

                <Button
                  minHeight={46}
                  fontWeight="600"
                  color="$color"
                  backgroundColor="$color4"
                  disabled={isBusy}
                  onPress={handleReloadProfile}
                >
                  Segarkan Status Verifikasi Akun
                </Button>
              </View>

              <View
                gap="$3"
                padding="$4"
                borderWidth={1}
                borderRadius="$3"
                borderColor="$color5"
                backgroundColor="$color1"
              >
                <Text fontSize="$4" fontWeight="bold" color="$color">
                  Eksplorasi Rute Terproteksi (InsideStack)
                </Text>
                <Text fontSize="$2" color="$color11">
                  Uji perpindahan antar layar terproteksi dan pemutusan sesi melalui listener onAuthStateChanged.
                </Text>

                <Button
                  minHeight={46}
                  fontWeight="600"
                  color="$background"
                  backgroundColor="$color"
                  onPress={() => router.push("/details" as Href)}
                >
                  Buka Halaman Detail Sesi
                </Button>

                <Button
                  minHeight={46}
                  fontWeight="600"
                  color="$color"
                  backgroundColor="$color4"
                  onPress={() => signOut()}
                >
                  Logout &amp; Kembali ke Layar Login
                </Button>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
