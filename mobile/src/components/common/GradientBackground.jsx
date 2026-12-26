import React from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeMode } from '../../context/ThemeContext';

export default function GradientBackground({ children, style }) {
  const { colors: palette } = useThemeMode();
  return (
    <LinearGradient colors={palette.bgGradient} locations={[0, 0.35, 1]} style={[styles.fill, style]}>
      {children}
    </LinearGradient>
  );
}
const styles = StyleSheet.create({ fill: { flex: 1 } });
