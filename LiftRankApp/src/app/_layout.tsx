import { ThemeProvider, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Suspense, useEffect } from 'react';
import { ActivityIndicator, AppState } from 'react-native';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import {
  Oswald_500Medium,
  Oswald_600SemiBold,
  Oswald_700Bold,
} from '@expo-google-fonts/oswald';
import {
  Barlow_400Regular,
  Barlow_500Medium,
  Barlow_600SemiBold,
  Barlow_700Bold,
} from '@expo-google-fonts/barlow';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';
import { PressStart2P_400Regular } from '@expo-google-fonts/press-start-2p';

import { ThemedView } from '@/components/themed-view';
import { Colors, Fonts } from '@/constants/theme';
import { migrateDbIfNeeded } from '@/db/migrate';
import {
  checkAuthSessionExpiry,
  restoreAuthSession,
  touchAuthSession,
  useAuthStore,
} from '@/store/auth-store';

SplashScreen.preventAutoHideAsync();

const navTheme = {
  dark: true,
  colors: {
    primary: Colors.dark.accent,
    background: Colors.dark.background,
    card: Colors.dark.backgroundElement,
    text: Colors.dark.text,
    border: Colors.dark.border,
    notification: Colors.dark.accent,
  },
  fonts: {
    regular: { fontFamily: Fonts.body, fontWeight: '400' },
    medium: { fontFamily: Fonts.sans, fontWeight: '500' },
    bold: { fontFamily: Fonts.bold, fontWeight: '700' },
    heavy: { fontFamily: Fonts.displayBold, fontWeight: '800' },
  },
} as const;

/** O app só abre em Hoje depois da hidratação/validação; o fallback fica durante a checagem. */
export const unstable_settings = {
  anchor: '(tabs)',
};

function RootNavigator() {
  const status = useAuthStore((s) => s.status);
  const userId = useAuthStore((s) => s.userId);
  const canAccessApp = status === 'authenticated' || status === 'guest';
  const canAccessAuth = status !== 'authenticated';
  const sessionKey = status === 'authenticated' ? `account-${userId}` : status;

  return (
    <Stack key={sessionKey}>
      <Stack.Protected guard={canAccessApp} redirectTo="/(auth)/login">
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={canAccessAuth} redirectTo="/">
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

function SessionGate() {
  const db = useSQLiteContext();
  const status = useAuthStore((s) => s.status);

  useEffect(() => {
    void restoreAuthSession(db);
  }, [db]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void checkAuthSessionExpiry();
      } else if (nextState === 'background') {
        void touchAuthSession();
      }
    });
    return () => subscription.remove();
  }, [status]);

  useEffect(() => {
    if (status !== 'loading') {
      SplashScreen.hideAsync().catch((error) => {
        if (__DEV__) console.warn('[root] falha ao esconder splash', error);
      });
    }
  }, [status]);

  if (status === 'loading') return null;
  return <RootNavigator />;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Oswald_500Medium,
    Oswald_600SemiBold,
    Oswald_700Bold,
    Barlow_400Regular,
    Barlow_500Medium,
    Barlow_600SemiBold,
    Barlow_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_700Bold,
    PressStart2P_400Regular,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <SQLiteProvider databaseName="liftrank.db" onInit={migrateDbIfNeeded} useSuspense>
          <Suspense
            fallback={
              <ThemedView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator color={Colors.dark.accent} />
              </ThemedView>
            }>
            <ThemeProvider value={navTheme}>
              <StatusBar style="light" />
              <SessionGate />
            </ThemeProvider>
          </Suspense>
        </SQLiteProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
