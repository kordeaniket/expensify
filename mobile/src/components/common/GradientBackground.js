import React from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../theme';

export default function GradientBackground({ children, style }) {
  return (
    <LinearGradient colors={colors.bgGradient} locations={[0, 0.35, 1]} style={[styles.fill, style]}>
      {children}
    </LinearGradient>
  );
}
const styles = StyleSheet.create({ fill: { flex: 1 } });
