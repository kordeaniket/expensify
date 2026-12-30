import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrency, formatDate } from '../../utils/format';

export default function PlaceCard({ place, onToggleFavorite, onEdit, onDelete }) {
  const { colors: palette } = useThemeMode();
  const locationText = [place.city, place.country].filter(Boolean).join(', ');
  const accent = palette.accentOrange;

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
      <View style={[styles.iconBox, { backgroundColor: `${accent}18` }]}>
        <Ionicons name="location" size={16} color={accent} />
      </View>

      <View style={styles.mid}>
        <View style={styles.titleRow}>
          <AppText style={[styles.title, { color: palette.text }]} numberOfLines={1}>
            {place.name}
          </AppText>
          <Ionicons name="star" size={11} color={palette.primary} />
          <AppText variant="caption" style={{ color: palette.primary, fontWeight: '800', fontSize: 10.5 }}>
            {place.rating || 5}
          </AppText>
        </View>
        <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }} numberOfLines={1}>
          {locationText ? `${locationText} • ` : ''}
          {place.category || 'Vacation'} • {formatDate(place.visitDate)}
          {place.amountSpent > 0 ? ` • ${formatCurrency(place.amountSpent)}` : ''}
        </AppText>
      </View>

      <View style={styles.actions}>
        <Pressable onPress={() => onToggleFavorite(place)} hitSlop={6} style={styles.iconBtn}>
          <Ionicons
            name={place.isFavorite ? 'heart' : 'heart-outline'}
            size={16}
            color={place.isFavorite ? palette.danger : palette.textMuted}
          />
        </Pressable>
        <Pressable onPress={() => onEdit(place)} hitSlop={6} style={styles.iconBtn}>
          <Ionicons name="create-outline" size={16} color={palette.textMuted} />
        </Pressable>
        <Pressable onPress={() => onDelete(place)} hitSlop={6} style={styles.iconBtn}>
          <Ionicons name="trash-outline" size={16} color={palette.danger} />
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
    gap: 10,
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
    gap: 4,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 5,
  },
  iconBtn: {
    padding: 2,
  },
});
