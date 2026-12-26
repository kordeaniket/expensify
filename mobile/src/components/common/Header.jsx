import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppText from './AppText';
import { useThemeMode } from '../../context/ThemeContext';

export default function Header({ title, onLeft, leftIcon = 'chevron-back', onRight, rightIcon }) {
  const { colors: palette } = useThemeMode();
  return (
    <View style={styles.row}>
      <Pressable onPress={onLeft} style={styles.side}>
        {onLeft && <Ionicons name={leftIcon} size={22} color={palette.text} />}
      </Pressable>
      <AppText variant="h2">{title}</AppText>
      <Pressable onPress={onRight} style={styles.side}>
        {rightIcon && <Ionicons name={rightIcon} size={22} color={palette.text} />}
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  side: { width: 32 },
});
