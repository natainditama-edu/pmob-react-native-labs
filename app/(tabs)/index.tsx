import { Text, useTheme, View } from "@tamagui/core";
import { useRouter, type Href } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { LogOut } from "@/components/icons";
import { useAuth } from "@/providers/auth-provider";
import { mapFirebaseAuthError } from "@/services/auth-service";

function formatProviderLabel(providerId: string | undefined): string {
  if (providerId === "google.com") {
    return "Google (Firebase Auth)";
  }
  if (providerId === "password") {
    return "Email dan Kata Sandi";
  }
  return providerId ?? "Firebase Authentication";
}

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const primaryProvider = user?.providerData[0]?.providerId;

  const handleSignOut = async () => {
    if (isSigningOut) {
      return;
    }
    setErrorMessage(null);
    setIsSigningOut(true);
    try {
      await signOut();
    } catch (error) {
      setErrorMessage(mapFirebaseAuthError(error));
    } finally {
      setIsSigningOut(false);
    }
  };

  if (!user) {
    return (
      <View flex={1} backgroundColor="$background">
        <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1 }}>
          <View flex={1} justifyContent="center" paddingHorizontal="$5" maxWidth={480} width="100%" alignSelf="center" gap="$3">
            <Text fontSize="$6" fontWeight="bold" color="$color" accessibilityRole="header">
              Tidak Ada Sesi Aktif
            </Text>
            <Text fontSize="$3" color="$color11">
              Sesi pengguna telah berakhir. Masuk kembali untuk mengakses halaman beranda.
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

  const accountHeadline = user.displayName || user.email || user.uid;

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
                Beranda Akun
              </Text>
              <Text fontSize="$3" color="$color11">
                Anda masuk sebagai pengguna terautentikasi pada proyek Firebase ini.
              </Text>
            </View>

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
                  Gagal keluar: {errorMessage}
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
                <Text fontSize="$2" color="$color10">
                  Akun Aktif
                </Text>
                <Text fontSize="$5" fontWeight="bold" color="$color" selectable>
                  {accountHeadline}
                </Text>
                {user.displayName && user.email && (
                  <Text fontSize="$2" color="$color11" selectable>
                    {user.email}
                  </Text>
                )}
              </View>

              <View borderTopWidth={1} borderColor="$color5" paddingTop="$2.5" gap="$1">
                <Text fontSize="$2" color="$color10">
                  Metode Autentikasi
                </Text>
                <Text fontSize="$3" fontWeight="600" color="$color">
                  {formatProviderLabel(primaryProvider)}
                </Text>
              </View>

              <View borderTopWidth={1} borderColor="$color5" paddingTop="$2.5" gap="$1">
                <Text fontSize="$2" color="$color10">
                  Status Verifikasi Email
                </Text>
                <Text fontSize="$3" fontWeight="600" color="$color">
                  {user.emailVerified ? "Sudah Terverifikasi" : "Menunggu Verifikasi Email"}
                </Text>
              </View>
            </View>

            <View gap="$3">
              <Text fontSize="$4" fontWeight="bold" color="$color">
                Tindakan Sesi
              </Text>
              <Text fontSize="$2" color="$color11">
                Periksa atribut lengkap pengguna dari Firebase atau akhiri sesi pada perangkat ini.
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
                hoverStyle={{ opacity: 0.9 }}
                pressStyle={{ opacity: 0.8 }}
                focusStyle={{ borderColor: "$color", borderWidth: 2 }}
                onPress={() => router.push("/details" as Href)}
                accessibilityLabel="Lihat Rincian Sesi"
              >
                Lihat Rincian Sesi
              </Button>

              <Button
                minHeight={48}
                borderRadius="$3"
                fontWeight="600"
                color="$color"
                backgroundColor="$color1"
                borderWidth={1}
                borderColor="$color9"
                cursor={isSigningOut ? "not-allowed" : "pointer"}
                hoverStyle={{ backgroundColor: "$color2" }}
                pressStyle={{ backgroundColor: "$color3" }}
                focusStyle={{ borderColor: "$color", borderWidth: 2 }}
                disabled={isSigningOut}
                opacity={isSigningOut ? 0.65 : 1}
                icon={isSigningOut ? undefined : <LogOut size={18} color="$color" />}
                onPress={handleSignOut}
                accessibilityLabel="Keluar dari Akun"
              >
                {isSigningOut ? (
                  <View flexDirection="row" alignItems="center" gap="$2">
                    <ActivityIndicator size="small" color={theme.color.val} />
                    <Text fontSize="$3" fontWeight="600" color="$color">
                      Mengakhiri sesi...
                    </Text>
                  </View>
                ) : (
                  "Keluar dari Akun"
                )}
              </Button>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
