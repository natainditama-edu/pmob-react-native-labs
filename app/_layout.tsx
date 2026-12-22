import { Text, useTheme, View } from "@tamagui/core";
import { useFonts } from "expo-font";
import { Stack, useRouter, useSegments, type Href } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { ActivityIndicator } from "react-native";

import { AuthProvider, useAuth } from "@/providers/auth-provider";
import { UiProvider } from "@/providers/ui-provider";

SplashScreen.preventAutoHideAsync().catch(() => {
  // No-op on web where native splash control is absent.
});

function AuthNavigationGate() {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const theme = useTheme();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const firstSegment = segments[0] as string | undefined;
    const inAuthGroup = firstSegment === "(auth)";

    if (!user && !inAuthGroup) {
      router.replace("/login" as Href);
      return;
    }

    if (user && inAuthGroup) {
      router.replace("/" as Href);
    }
  }, [user, isLoading, segments, router]);

  if (isLoading) {
    return (
      <View flex={1} justifyContent="center" alignItems="center" backgroundColor="$background" gap="$3">
        <ActivityIndicator size="large" color={theme.color.val} />
        <Text fontSize="$3" color="$color11">
          Memeriksa sesi autentikasi...
        </Text>
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTitleAlign: "center",
        headerStyle: {
          backgroundColor: theme.background.val,
        },
        headerTintColor: theme.color.val,
      }}
    >
      <Stack.Screen
        name="(auth)"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="(tabs)"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="details"
        options={{
          title: "Detail Sesi Akun",
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="+not-found"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Inter: require("@tamagui/font-inter/otf/Inter-Medium.otf"),
    InterBold: require("@tamagui/font-inter/otf/Inter-Bold.otf"),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <UiProvider theme="system">
      <AuthProvider>
        <AuthNavigationGate />
      </AuthProvider>
    </UiProvider>
  );
}
