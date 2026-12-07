import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme';

export default function FAB({ onPress, icon = 'add', style }) {
  return (
    <Pressable onPress={onPress} style={[styles.wrap, style]}>
      <LinearGradient colors={colors.fabGradient} style={styles.fab}>
        <Ionicons name={icon} size={26} color="#fff" />
      </LinearGradient>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  wrap: { position: 'absolute', right: 20, bottom: 20 },
  fab: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
});
