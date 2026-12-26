import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrencyExact, formatDate } from '../../utils/format';
import { colors, radius } from '../../theme';

export default function PlaceCard({ place, onToggleFavorite, onEdit, onDelete }) {
  const { colors: palette } = useThemeMode();
  const locationText = [place.city, place.country].filter(Boolean).join(', ');

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <View style={styles.topRow}>
        <View style={styles.titleWrap}>
          <View style={styles.iconBadge}>
            <Ionicons name="location" size={20} color={palette.accentOrange} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText style={[styles.name, { color: palette.text }]} numberOfLines={1}>{place.name}</AppText>
            {locationText ? (
              <AppText variant="caption" numberOfLines={1}>{locationText}</AppText>
            ) : null}
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable onPress={() => onToggleFavorite(place)} style={styles.iconBtn} hitSlop={6}>
            <Ionicons
              name={place.isFavorite ? 'heart' : 'heart-outline'}
              size={20}
              color={place.isFavorite ? palette.danger : palette.textMuted}
            />
          </Pressable>
          <Pressable onPress={() => onEdit(place)} style={styles.iconBtn}>
            <Ionicons name="create-outline" size={18} color={palette.textMuted} />
          </Pressable>
          <Pressable onPress={() => onDelete(place)} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={18} color={palette.danger} />
          </Pressable>
        </View>
      </View>

      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Ionicons
            key={n}
            name={n <= (place.rating || 5) ? 'star' : 'star-outline'}
            size={14}
            color={palette.primary}
          />
        ))}
        <AppText variant="caption" style={styles.ratingText}>({place.rating || 5}/5)</AppText>
      </View>

      <View style={styles.metaRow}>
        <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
          <Ionicons name="pricetag-outline" size={12} color={palette.accentOrange} />
          <AppText variant="caption" style={{ color: palette.text, fontSize: 11 }}>{place.category || 'Vacation'}</AppText>
        </View>
        <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
          <Ionicons name="calendar-outline" size={12} color={palette.accentTeal} />
          <AppText variant="caption" style={{ color: palette.text, fontSize: 11 }}>{formatDate(place.visitDate)}</AppText>
        </View>
        {place.amountSpent > 0 ? (
          <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
            <Ionicons name="wallet-outline" size={12} color={palette.primary} />
            <AppText variant="caption" style={{ color: palette.text, fontSize: 11 }}>
              {formatCurrencyExact(place.amountSpent)}
            </AppText>
          </View>
        ) : null}
      </View>

      {place.highlights?.length > 0 ? (
        <View style={styles.highlightsRow}>
          {place.highlights.map((h, i) => (
            <View key={`${h}-${i}`} style={styles.highlightTag}>
              <AppText variant="caption" style={styles.highlightText}>#{h}</AppText>
            </View>
          ))}
        </View>
      ) : null}

      {place.notes ? (
        <AppText variant="caption" style={styles.notes} numberOfLines={2}>
          {place.notes}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(242, 107, 58, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    padding: 4,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginBottom: 8,
  },
  ratingText: {
    marginLeft: 4,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  pillText: {
    color: colors.text,
    fontSize: 11,
  },
  highlightsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  highlightTag: {
    backgroundColor: 'rgba(22, 197, 216, 0.14)',
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  highlightText: {
    color: colors.accentTeal,
    fontSize: 11,
  },
  notes: {
    lineHeight: 17,
    fontStyle: 'italic',
  },
});
