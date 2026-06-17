import { Redirect, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AppProvider, useApp } from "@/context/AppContext";

function AuthGuard() {
  const { isSignedIn } = useApp();

  if (!isSignedIn) {
    return <Redirect href="/(auth)" />
  } else {
    return <Redirect href="/(tabs)" />
  }
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <AuthGuard />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="chat/[id]" options={{ animation: "slide_from_right" }} />
        </Stack>
        <StatusBar style="dark" />
      </AppProvider>
    </GestureHandlerRootView>
  );
}
