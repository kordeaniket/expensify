import React from 'react';
import { TextInput, StyleSheet } from 'react-native';
import { colors, radius } from '../../theme';

export default function Input({ style, ...rest }) {
  return <TextInput placeholderTextColor={colors.textMuted} style={[styles.input, style]} {...rest} />;
}
const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface, color: colors.text, borderRadius: radius.md,
    paddingHorizontal: 16, paddingVertical: 14, borderWidth: 1, borderColor: colors.border, marginBottom: 12,
  },
});
