import React from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AppText from './AppText';
import { colors, radius } from '../../theme';

// variant: primary | secondary | danger | ghost
export default function Button({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  size = 'md',
  icon,
  style,
  textStyle,
}) {
  const isDisabled = disabled || loading;
  const padV = size === 'sm' ? 10 : 14;
  const padH = size === 'sm' ? 14 : 20;
  const labelText = loading ? 'Please wait…' : title;

  const inner = (
    <View style={styles.inner}>
      {icon && !loading ? (
        <Ionicons
          name={icon}
          size={size === 'sm' ? 16 : 18}
          color={variant === 'secondary' || variant === 'ghost' ? colors.text : '#FFFFFF'}
          style={{ marginRight: 6 }}
        />
      ) : null}
      <AppText
        style={[
          styles.txt,
          size === 'sm' && styles.txtSm,
          variant === 'secondary' && styles.txtSecondary,
          variant === 'ghost' && styles.txtGhost,
          textStyle,
        ]}
      >
        {labelText}
      </AppText>
    </View>
  );

  if (variant === 'primary') {
    return (
      <Pressable onPress={onPress} disabled={isDisabled} style={[isDisabled && styles.disabled, style]}>
        <LinearGradient
          colors={colors.fabGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.btn, { paddingVertical: padV, paddingHorizontal: padH }]}
        >
          {inner}
        </LinearGradient>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.btn,
        { paddingVertical: padV, paddingHorizontal: padH },
        variant === 'secondary' && styles.secondary,
        variant === 'danger' && styles.danger,
        variant === 'ghost' && styles.ghost,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {inner}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  danger: {
    backgroundColor: colors.danger,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  disabled: {
    opacity: 0.6,
  },
  txt: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  txtSm: {
    fontSize: 13,
  },
  txtSecondary: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  txtGhost: {
    color: colors.primary,
    fontWeight: '600',
  },
});
