import React from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { ThemeProvider, useThemeMode } from './src/context/ThemeContext';
import ErrorBoundary from './src/components/common/ErrorBoundary';
import RootNavigator from './src/navigation/RootNavigator';

SplashScreen.preventAutoHideAsync().catch(() => {});

if (typeof global !== 'undefined' && global.ErrorUtils?.getGlobalHandler && global.ErrorUtils?.setGlobalHandler) {
  const defaultHandler = global.ErrorUtils.getGlobalHandler();
  global.ErrorUtils.setGlobalHandler((error, isFatal) => {
    console.error(
      `[GlobalError fatal=${Boolean(isFatal)}]`,
      error?.name,
      error?.message,
      '\nSTACK:\n',
      error?.stack || '(no stack)'
    );
    if (typeof defaultHandler === 'function') {
      defaultHandler(error, isFatal);
    }
  });
}

function AppShell() {
  const { isDark, colors: palette, themeReady } = useThemeMode();
  if (!themeReady) return null;

  return (
    <SafeAreaProvider style={{ flex: 1, backgroundColor: palette.bg }}>
      <ErrorBoundary>
        <AuthProvider>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <RootNavigator />
        </AuthProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}
