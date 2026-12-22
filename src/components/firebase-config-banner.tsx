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
      borderColor="$color9"
      backgroundColor="$color2"
      gap="$2"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Text fontSize="$3" fontWeight="bold" color="$color">
        Variabel Lingkungan Firebase Belum Terisi
      </Text>
      <Text fontSize="$2" color="$color11">
        Salin berkas .env.example menjadi .env, lalu isi variabel berikut dari Firebase Console agar autentikasi aktif:
      </Text>
      <View borderTopWidth={1} borderColor="$color5" paddingTop="$2" gap="$1">
        {missingKeys.map((envKey) => (
          <Text key={envKey} fontSize="$2" fontWeight="600" color="$color" selectable>
            {envKey}
          </Text>
        ))}
      </View>
    </View>
  );
}
