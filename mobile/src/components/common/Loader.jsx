import React, { useEffect, useRef } from 'react';
import { View, Modal, Animated, Easing, StyleSheet } from 'react-native';
import AppText from './AppText';
import { useThemeMode } from '../../context/ThemeContext';
import { colors, radius } from '../../theme';

const SIZES = { small: 28, medium: 44, large: 60 };

export default function Loader({ visible = true, text, size = 'medium', overlay = false }) {
  const { colors: palette } = useThemeMode();
  const spin = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    if (!visible) return;
    const spinAnim = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 950,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    const pulseAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.15,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.85,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    spinAnim.start();
    pulseAnim.start();
    return () => {
      spinAnim.stop();
      pulseAnim.stop();
    };
  }, [visible, spin, pulse]);

  if (!visible) return null;

  const dim = SIZES[size] || SIZES.medium;
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const content = (
    <View style={[styles.wrap, overlay && [styles.overlayBox, { backgroundColor: palette.surface, borderColor: palette.border }]]}>
      <View style={{ width: dim, height: dim, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View
          style={[
            styles.ring,
            {
              width: dim,
              height: dim,
              borderRadius: dim / 2,
              borderWidth: size === 'small' ? 3 : 4,
              transform: [{ rotate }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.coreDot,
            {
              width: dim * 0.28,
              height: dim * 0.28,
              borderRadius: (dim * 0.28) / 2,
              transform: [{ scale: pulse }],
            },
          ]}
        />
      </View>
      {text ? <AppText variant="caption" style={styles.text}>{text}</AppText> : null}
    </View>
  );

  if (overlay) {
    return (
      <Modal visible={visible} transparent animationType="fade">
        <View style={styles.backdrop}>{content}</View>
      </Modal>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 8, 18, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: 28,
    paddingVertical: 24,
  },
  ring: {
    borderColor: 'rgba(242, 185, 59, 0.2)',
    borderTopColor: colors.primary,
    borderRightColor: colors.accentOrange,
  },
  coreDot: {
    position: 'absolute',
    backgroundColor: colors.accentTeal,
  },
  text: {
    marginTop: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
});
