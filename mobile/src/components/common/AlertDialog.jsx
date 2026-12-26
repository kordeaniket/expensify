import React, { useEffect, useRef } from 'react';
import { Modal, View, Pressable, Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AppText from './AppText';
import { useThemeMode } from '../../context/ThemeContext';
import { colors, radius } from '../../theme';

const VARIANTS = {
  info: { icon: 'information-circle-outline', color: colors.accentTeal },
  success: { icon: 'checkmark-circle-outline', color: colors.success },
  warning: { icon: 'alert-circle-outline', color: colors.primary },
  danger: { icon: 'trash-outline', color: colors.danger },
};

export default function AlertDialog({
  visible,
  title,
  message,
  type = 'info',
  icon,
  confirmText = 'OK',
  cancelText,
  onConfirm,
  onCancel,
  loading = false,
}) {
  const scale = useRef(new Animated.Value(0.9)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }),
      ]).start();
    } else {
      scale.setValue(0.9);
      opacity.setValue(0);
    }
  }, [visible, opacity, scale]);

  const { colors: palette } = useThemeMode();
  const variant = VARIANTS[type] || VARIANTS.info;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onCancel || onConfirm}>
      <Animated.View style={[styles.backdrop, { opacity }]}>
        <Animated.View
          style={[
            styles.card,
            { backgroundColor: palette.surface, borderColor: palette.border, transform: [{ scale }] },
          ]}
        >
          <View style={[styles.iconBadge, { backgroundColor: `${variant.color}20` }]}>
            <Ionicons name={icon || variant.icon} size={28} color={variant.color} />
          </View>

          {title ? <AppText variant="h2" style={styles.title}>{title}</AppText> : null}
          {message ? <AppText style={styles.message}>{message}</AppText> : null}

          <View style={styles.actions}>
            {cancelText ? (
              <Pressable onPress={onCancel} disabled={loading} style={styles.cancelBtn}>
                <AppText style={styles.cancelText}>{cancelText}</AppText>
              </Pressable>
            ) : null}

            <Pressable onPress={onConfirm} disabled={loading} style={{ flex: 1 }}>
              {type === 'danger' ? (
                <View style={[styles.confirmBtn, { backgroundColor: colors.danger }]}>
                  <AppText style={styles.confirmText}>{loading ? 'Please wait…' : confirmText}</AppText>
                </View>
              ) : (
                <LinearGradient colors={colors.fabGradient} style={styles.confirmBtn}>
                  <AppText style={styles.confirmText}>{loading ? 'Please wait…' : confirmText}</AppText>
                </LinearGradient>
              )}
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 8, 18, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 22,
    alignItems: 'center',
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  confirmBtn: {
    borderRadius: radius.pill,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: {
    color: colors.text,
    fontWeight: '700',
  },
});
