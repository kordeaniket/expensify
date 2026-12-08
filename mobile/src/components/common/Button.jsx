import React, { useRef } from 'react';
import { Pressable, View, Animated, StyleSheet } from 'react-native';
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
  const scale = useRef(new Animated.Value(1)).current;
  const isDisabled = disabled || loading;
  const padV = size === 'sm' ? 10 : 14;
  const padH = size === 'sm' ? 14 : 20;
  const labelText = loading ? 'Please wait…' : title;

  const animateTo = (val) => {
    Animated.spring(scale, { toValue: val, friction: 7, tension: 140, useNativeDriver: true }).start();
  };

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
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        onPressIn={() => animateTo(0.97)}
        onPressOut={() => animateTo(1)}
        style={[isDisabled && styles.disabled, style]}
      >
        <Animated.View style={{ transform: [{ scale }] }}>
          <LinearGradient
            colors={colors.fabGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.btn, { paddingVertical: padV, paddingHorizontal: padH }]}
          >
            {inner}
          </LinearGradient>
        </Animated.View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      onPressIn={() => animateTo(0.97)}
      onPressOut={() => animateTo(1)}
      style={[isDisabled && styles.disabled, style]}
    >
      <Animated.View
        style={[
          styles.btn,
          { paddingVertical: padV, paddingHorizontal: padH, transform: [{ scale }] },
          variant === 'secondary' && styles.secondary,
          variant === 'danger' && styles.danger,
          variant === 'ghost' && styles.ghost,
        ]}
      >
        {inner}
      </Animated.View>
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
