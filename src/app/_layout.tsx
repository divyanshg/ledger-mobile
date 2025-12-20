// Import  global CSS file
import '../../global.css';

import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import FlashMessage from 'react-native-flash-message';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Toaster } from 'sonner-native';

import { APIProvider } from '@/api';
import Splashscreen from '@/components/splash-screen'; // new splash component
import {
  authenticateAndRestoreSession,
  loadSelectedTheme,
  useAuth,
} from '@/lib';
import { useThemeConfig } from '@/lib/use-theme-config';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'index',
};

authenticateAndRestoreSession();
loadSelectedTheme();

export default function RootLayout() {
  const [isAppReady, setIsAppReady] = useState(false);
  const { status, userExists, token } = useAuth();

  useEffect(() => {
    // simulate asset loading
    const prepare = async () => {
      // ... load additional assets if needed ...
      setTimeout(() => {
        setIsAppReady(true);
      }, 2000);
    };
    prepare();
  }, []);

  if (!isAppReady) return <Splashscreen />;

  return (
    <Providers>
      <Stack>
        <Stack.Protected
          guard={status === 'signIn' && userExists && token != null}
        >
          <Stack.Screen
            name="(protected)"
            options={{ headerShown: false, animation: 'none' }}
          />
        </Stack.Protected>
        <Stack.Protected guard={status === 'signOut' && token == null}>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </Providers>
  );
}

function Providers({ children }: { children: React.ReactNode }) {
  const theme = useThemeConfig();

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={{ flex: 1 }}
        edges={['top', 'left', 'right', 'bottom']}
      >
        <GestureHandlerRootView
          style={styles.container}
          className={theme.dark ? `dark` : undefined}
        >
          <KeyboardProvider>
            <ThemeProvider value={theme}>
              <APIProvider>
                <BottomSheetModalProvider>{children}</BottomSheetModalProvider>
              </APIProvider>
            </ThemeProvider>
          </KeyboardProvider>
          <FlashMessage position="top" />
          <Toaster />
        </GestureHandlerRootView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
});
