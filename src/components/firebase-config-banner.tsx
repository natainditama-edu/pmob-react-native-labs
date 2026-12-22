import { Text, View } from "@tamagui/core";
import React from "react";

import type { FirebaseEnvKey } from "@/config/firebase-env";

interface FirebaseConfigBannerProps {
  missingKeys: readonly FirebaseEnvKey[];
}

export function FirebaseConfigBanner({ missingKeys }: FirebaseConfigBannerProps) {
  if (missingKeys.length === 0) {
    return null;
  }

  return (
    <View
      padding="$3.5"
      borderRadius="$3"
      borderWidth={1}
      borderColor="$color8"
      backgroundColor="$color2"
      gap="$1.5"
      accessibilityRole="alert"
    >
      <Text fontSize="$3" fontWeight="bold" color="$color">
        Konfigurasi Firebase Belum Lengkap
      </Text>
      <Text fontSize="$2" color="$color11">
        Salin berkas .env.example menjadi .env.local, lalu lengkapi variabel berikut dari Firebase Console:
      </Text>
      <Text fontSize="$2" fontWeight="600" color="$color">
        {missingKeys.join(", ")}
      </Text>
    </View>
  );
}
