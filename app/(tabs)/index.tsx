import { Text, useTheme, View } from "@tamagui/core";
import { useRouter, type Href } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { LogOut, UserRound } from "@/components/icons";
import { useAuth } from "@/providers/auth-provider";
import { mapFirebaseAuthError } from "@/services/auth-service";

function formatProviderLabel(providerId: string | undefined): string {
  if (providerId === "google.com") {
    return "Google OAuth 2.0";
  }
  if (providerId === "password") {
    return "Email & Kata Sandi";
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

  return (
    <View flex={1} backgroundColor="$background">
      <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1 }}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 48 }}
          showsVerticalScrollIndicator={false}
        >
          <View width="100%" maxWidth={480} alignSelf="center" gap="$4">
            <View gap="$1.5">
              <Text fontSize="$2" fontWeight="600" color="$color10">
                Beranda Terproteksi
              </Text>
              <Text fontSize="$8" fontWeight="bold" color="$color">
                Selamat Datang
              </Text>
              <Text fontSize="$3" color="$color11">
                Sesi Firebase Authentication Anda aktif dan dilindungi oleh pengawas rute otomatis.
              </Text>
            </View>

            {errorMessage && (
              <View
                padding="$3"
                borderRadius="$3"
                borderWidth={1}
                borderColor="$color8"
                backgroundColor="$color3"
                accessibilityRole="alert"
              >
                <Text fontSize="$2" fontWeight="600" color="$color">
                  Perhatian: {errorMessage}
                </Text>
              </View>
            )}

            <View
              gap="$3"
              padding="$4"
              borderWidth={1}
              borderRadius="$3"
              borderColor="$color5"
              backgroundColor="$color1"
            >
              <View flexDirection="row" alignItems="center" gap="$3">
                <View
                  width={44}
                  height={44}
                  borderRadius="$3"
                  borderWidth={1}
                  borderColor="$color8"
                  backgroundColor="$color2"
                  justifyContent="center"
                  alignItems="center"
                >
                  <UserRound size={20} color="$color" />
                </View>
                <View flex={1} gap="$0.5">
                  <Text fontSize="$4" fontWeight="bold" color="$color" numberOfLines={1}>
                    {user?.displayName || "Pengguna Terautentikasi"}
                  </Text>
                  <Text fontSize="$2" color="$color11" numberOfLines={1}>
                    {user?.email || "Sesi tanpa alamat email publik"}
                  </Text>
                </View>
              </View>

              <View
                padding="$3"
                borderRadius="$3"
                borderWidth={1}
                borderColor="$color5"
                backgroundColor="$color2"
                gap="$2"
              >
                <View flexDirection="row" justifyContent="space-between" alignItems="center" gap="$2">
                  <Text fontSize="$2" color="$color10">
                    Metode Autentikasi
                  </Text>
                  <Text fontSize="$2" fontWeight="bold" color="$color">
                    {formatProviderLabel(primaryProvider)}
                  </Text>
                </View>

                <View flexDirection="row" justifyContent="space-between" alignItems="center" gap="$2">
                  <Text fontSize="$2" color="$color10">
                    Status Verifikasi Email
                  </Text>
                  <Text fontSize="$2" fontWeight="bold" color="$color">
                    {user?.emailVerified ? "Terverifikasi" : "Belum Terverifikasi"}
                  </Text>
                </View>
              </View>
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
                Navigasi &amp; Kontrol Sesi
              </Text>
              <Text fontSize="$2" color="$color11">
                Buka layar detail untuk memeriksa atribut lengkap sesi Firebase atau akhiri sesi aktif.
              </Text>

              <Button
                minHeight={46}
                fontWeight="600"
                color="$background"
                backgroundColor="$color"
                onPress={() => router.push("/details" as Href)}
                accessibilityLabel="Open Detail"
              >
                Open Detail (Rincian Sesi)
              </Button>

              <Button
                minHeight={46}
                fontWeight="600"
                color="$color"
                backgroundColor="$color4"
                disabled={isSigningOut}
                opacity={isSigningOut ? 0.65 : 1}
                icon={isSigningOut ? undefined : <LogOut size={18} color="$color" />}
                onPress={handleSignOut}
                accessibilityLabel="Logout"
              >
                {isSigningOut ? <ActivityIndicator size="small" color={theme.color.val} /> : "Logout (Keluar Akun)"}
              </Button>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
