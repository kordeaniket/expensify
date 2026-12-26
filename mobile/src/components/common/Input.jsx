import React from 'react';
import { View, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppText from './AppText';
import { useThemeMode } from '../../context/ThemeContext';
import { radius } from '../../theme';

export default function Input({
  label,
  error,
  leftIcon,
  rightIcon,
  onRightPress,
  containerStyle,
  style,
  ...rest
}) {
  const { colors: palette } = useThemeMode();
  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? (
        <AppText variant="caption" style={[styles.label, { color: palette.textMuted }]}>
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.inputBox,
          { backgroundColor: palette.surface, borderColor: error ? palette.danger : palette.border },
        ]}
      >
        {leftIcon ? (
          <Ionicons name={leftIcon} size={18} color={palette.textMuted} style={styles.leftIcon} />
        ) : null}
        <TextInput
          placeholderTextColor={palette.textMuted}
          style={[styles.input, { color: palette.text }, style]}
          {...rest}
        />
        {rightIcon ? (
          <Pressable onPress={onRightPress} hitSlop={8}>
            <Ionicons name={rightIcon} size={18} color={palette.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="caption" style={[styles.errorText, { color: palette.danger }]}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 12,
  },
  label: {
    fontWeight: '600',
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 14,
  },
  errorText: {
    marginTop: 4,
  },
});
