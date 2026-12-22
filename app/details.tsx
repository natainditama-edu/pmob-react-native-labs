import { Text, View } from "@tamagui/core";
import { useRouter } from "expo-router";
import React from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { useAuth } from "@/providers/auth-provider";

interface MetadataRowProps {
  label: string;
  value: string;
}

function MetadataRow({ label, value }: MetadataRowProps) {
  return (
    <View paddingVertical="$2.5" borderBottomWidth={1} borderBottomColor="$color5" gap="$1">
      <Text fontSize="$2" color="$color10">
        {label}
      </Text>
      <Text fontSize="$3" fontWeight="600" color="$color" selectable>
        {value}
      </Text>
    </View>
  );
}

export default function DetailsScreen() {
  const { user, refreshUser, signOut } = useAuth();
  const router = useRouter();

  const providerList = user?.providerData.map((item) => item.providerId).join(", ") || "password";

  return (
    <View flex={1} backgroundColor="$background">
      <SafeAreaView edges={["left", "right", "bottom"]} style={{ flex: 1 }}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 32 }}
          showsVerticalScrollIndicator={false}
        >
          <View width="100%" maxWidth={480} alignSelf="center" gap="$4">
            <View
              padding="$4"
              borderWidth={1}
              borderRadius="$3"
              borderColor="$color5"
              backgroundColor="$color1"
              gap="$2"
            >
              <Text fontSize="$5" fontWeight="bold" color="$color">
                Atribut Identitas Firebase
              </Text>
              <Text fontSize="$2" color="$color11" marginBottom="$1">
                Data berikut dibaca langsung dari objek User aktif pada Firebase Authentication.
              </Text>

              <MetadataRow label="User UID" value={user?.uid ?? "-"} />
              <MetadataRow label="Alamat Email" value={user?.email ?? "-"} />
              <MetadataRow label="Nama Tampilan" value={user?.displayName || "Belum diatur"} />
              <MetadataRow label="Provider Terhubung" value={providerList} />
              <MetadataRow
                label="Verifikasi Email"
                value={user?.emailVerified ? "Terverifikasi" : "Belum Terverifikasi"}
              />
              <MetadataRow label="Waktu Pembuatan Akun" value={user?.metadata.creationTime ?? "-"} />
              <MetadataRow label="Waktu Login Terakhir" value={user?.metadata.lastSignInTime ?? "-"} />
            </View>

            <View gap="$3">
              <Button
                minHeight={46}
                fontWeight="600"
                color="$background"
                backgroundColor="$color"
                onPress={() => {
                  if (router.canGoBack()) {
                    router.back();
                  } else {
                    router.replace("/");
                  }
                }}
              >
                Kembali ke Beranda
              </Button>

              <Button
                minHeight={46}
                fontWeight="600"
                color="$color"
                backgroundColor="$color2"
                borderWidth={1}
                borderColor="$color8"
                onPress={() => refreshUser()}
              >
                Muat Ulang Data Akun
              </Button>

              <Button
                minHeight={46}
                fontWeight="600"
                color="$color"
                backgroundColor="$color4"
                onPress={() => signOut()}
              >
                Logout (Keluar Akun)
              </Button>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
