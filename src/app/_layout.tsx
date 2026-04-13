// Import  global CSS file
import '../../global.css';

import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { ThemeProvider } from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import { Stack } from 'expo-router';
import * as Updates from 'expo-updates';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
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

if (!__DEV__) {
  Sentry.init({
    dsn: 'https://b704b4538754caf25362dd527e19d43e@o4510567181320192.ingest.us.sentry.io/4510567183810560',

    // Adds more context data to events (IP address, cookies, user, etc.)
    // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
    sendDefaultPii: true,

    // Enable Logs
    enableLogs: true,

    // Configure Session Replay
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1,
    integrations: [Sentry.mobileReplayIntegration()],

    // uncomment the line below to enable Spotlight (https://spotlightjs.com)
    // spotlight: __DEV__,
  });
}

export const unstable_settings = {
  initialRouteName: 'index',
};

authenticateAndRestoreSession();
loadSelectedTheme();

function RootLayout() {
  const [isAppReady, setIsAppReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const { status, userExists, token } = useAuth();

  const splashOpacity = useSharedValue(1);
  const splashStyle = useAnimatedStyle(() => ({
    opacity: splashOpacity.value,
  }));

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

  useEffect(() => {
    if (isAppReady) {
      splashOpacity.value = withTiming(0, { duration: 600 }, (finished) => {
        if (finished) {
          runOnJS(setShowSplash)(false);
        }
      });
    }
  }, [isAppReady]);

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
      {showSplash && (
        <Animated.View
          style={[StyleSheet.absoluteFill, splashStyle]}
          pointerEvents={isAppReady ? 'none' : 'auto'}
        >
          <Splashscreen />
        </Animated.View>
      )}
    </Providers>
  );
}

function Providers({ children }: { children: React.ReactNode }) {
  const theme = useThemeConfig();

  useEffect(() => {
    async function checkForUpdates() {
      if (__DEV__) {
        // Skip update checks in development
        return;
      }

      try {
        const update = await Updates.checkForUpdateAsync();

        if (update.isAvailable) {
          await Updates.fetchUpdateAsync();
          Alert.alert(
            'Update Downloaded',
            'A new update has been downloaded and will be applied now.',
            [
              {
                text: 'OK',
                onPress: async () => {
                  await Updates.reloadAsync();
                },
              },
            ],
            { cancelable: false }
          );
        }
      } catch (error) {
        console.error('Error checking for updates:', error);
        // Silently fail - don't alert users about update check failures
      }
    }

    checkForUpdates();
  }, []);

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

export default Sentry.wrap(RootLayout);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
});
