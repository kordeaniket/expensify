import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';

export default function DocumentCard({
  item,
  onCopyNumber,
  onOpenFile,
  onOpenLink,
  onTogglePin,
  onEdit,
  onDelete,
}) {
  const { colors: palette } = useThemeMode();
  const accent = item.color || (item.scope === 'company' ? palette.accentPurple : palette.primary);

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          borderLeftColor: accent,
        },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: `${accent}1A` }]}>
        <Ionicons
          name={item.scope === 'company' ? 'briefcase-outline' : 'document-text-outline'}
          size={16}
          color={accent}
        />
      </View>

      <View style={styles.mid}>
        <View style={styles.titleRow}>
          <AppText style={[styles.title, { color: palette.text }]} numberOfLines={1}>
            {item.title || item.docType}
          </AppText>
          {item.isPinned ? (
            <Ionicons name="pin" size={12} color={palette.primary} />
          ) : null}
        </View>
        <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }} numberOfLines={1}>
          {item.docType}
          {item.scope === 'company' && item.companyName ? ` • ${item.companyName}` : ''}
          {item.docNumber ? ` • ${item.docNumber}` : ''}
        </AppText>
      </View>

      <View style={styles.actions}>
        {item.docNumber ? (
          <Pressable onPress={() => onCopyNumber(item.docNumber)} hitSlop={6} style={styles.iconBtn}>
            <Ionicons name="copy-outline" size={15} color={palette.primary} />
          </Pressable>
        ) : null}
        {item.hasFile ? (
          <Pressable onPress={() => onOpenFile(item)} hitSlop={6} style={styles.iconBtn}>
            <Ionicons name="attach-outline" size={16} color={palette.accentTeal} />
          </Pressable>
        ) : null}
        {item.fileUrl ? (
          <Pressable onPress={() => onOpenLink(item.fileUrl)} hitSlop={6} style={styles.iconBtn}>
            <Ionicons name="link-outline" size={16} color={palette.accentPurple} />
          </Pressable>
        ) : null}
        <Pressable onPress={() => onTogglePin(item)} hitSlop={6} style={styles.iconBtn}>
          <Ionicons
            name={item.isPinned ? 'pin' : 'pin-outline'}
            size={15}
            color={item.isPinned ? palette.primary : palette.textMuted}
          />
        </Pressable>
        <Pressable onPress={() => onEdit(item)} hitSlop={6} style={styles.iconBtn}>
          <Ionicons name="create-outline" size={15} color={palette.textMuted} />
        </Pressable>
        <Pressable onPress={() => onDelete(item)} hitSlop={6} style={styles.iconBtn}>
          <Ionicons name="trash-outline" size={15} color={palette.danger} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderLeftWidth: 3.5,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 11,
    marginBottom: 7,
    gap: 9,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mid: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: {
    padding: 2,
  },
});
