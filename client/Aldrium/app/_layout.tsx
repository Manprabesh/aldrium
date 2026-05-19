import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useEffect, useState } from "react";
export const unstable_settings = {
  anchor: '(tabs)',
};
import * as SecureStore from "expo-secure-store";
import Interests from './screen/interest';
import PhotoViewerScreen from './screen/phtotoViewer';

export default function RootLayout() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null >(null)
  useEffect(() => {
    const checkAuth = async () => {
      const token = await SecureStore.getItemAsync("token");
      setIsLoggedIn(!!token);
    };
    // checkAuth();
    console.log("you have started the app")
  }, []);

  return (
    <ThemeProvider value={DefaultTheme}>
      {/* <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack> */}
       <Stack screenOptions={{ headerShown: false }}>
      {isLoggedIn ? (
        <Stack.Screen name="(tabs)" />
      ) : (
        <Stack.Screen name="(auth)/index" />
      )}

<Stack.Screen name="photoViewer"  />
      {/* <Stack.Screen name="interest" /> */}
    </Stack>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}