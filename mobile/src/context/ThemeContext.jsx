import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkColors, lightColors, syncThemeTypography } from '../theme';

const ThemeContext = createContext();
export const useThemeMode = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState('dark');
  const [themeReady, setThemeReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('themeMode')
      .then((saved) => {
        const next = saved === 'light' ? 'light' : 'dark';
        syncThemeTypography(next);
        setMode(next);
      })
      .catch(() => {})
      .finally(() => setThemeReady(true));
  }, []);

  const setThemeMode = async (nextMode) => {
    const resolved = nextMode === 'light' ? 'light' : 'dark';
    syncThemeTypography(resolved);
    setMode(resolved);
    await AsyncStorage.setItem('themeMode', resolved).catch(() => {});
  };

  const toggleTheme = () => setThemeMode(mode === 'dark' ? 'light' : 'dark');
  const palette = mode === 'light' ? lightColors : darkColors;

  return (
    <ThemeContext.Provider
      value={{ mode, isDark: mode === 'dark', colors: palette, themeReady, setThemeMode, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
