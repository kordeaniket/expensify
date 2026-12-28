import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrency, formatDate } from '../../utils/format';
import { radius } from '../../theme';

export default function PlaceCard({ place, onToggleFavorite, onEdit, onDelete }) {
  const { colors: palette } = useThemeMode();
  const locationText = [place.city, place.country].filter(Boolean).join(', ');
  const accent = palette.accentOrange;

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <View style={[styles.accentBar, { backgroundColor: accent }]} />

      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={[styles.iconBadge, { backgroundColor: `${accent}18` }]}>
            <Ionicons name="location" size={18} color={accent} />
          </View>

          <View style={styles.titleCol}>
            <View style={styles.nameRow}>
              <AppText style={[styles.name, { color: palette.text }]} numberOfLines={1}>
                {place.name}
              </AppText>
              <View style={[styles.ratingPill, { backgroundColor: `${palette.primary}18` }]}>
                <Ionicons name="star" size={11} color={palette.primary} />
                <AppText variant="caption" style={{ color: palette.primary, fontWeight: '800', fontSize: 10.5 }}>
                  {place.rating || 5}
                </AppText>
              </View>
            </View>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11.5 }} numberOfLines={1}>
              {locationText || place.category || 'Visited Place'}
            </AppText>
          </View>

          <View style={styles.actions}>
            <Pressable onPress={() => onToggleFavorite(place)} hitSlop={6} style={styles.iconBtn}>
              <Ionicons
                name={place.isFavorite ? 'heart' : 'heart-outline'}
                size={18}
                color={place.isFavorite ? palette.danger : palette.textMuted}
              />
            </Pressable>
            <Pressable onPress={() => onEdit(place)} hitSlop={6} style={styles.iconBtn}>
              <Ionicons name="create-outline" size={17} color={palette.textMuted} />
            </Pressable>
            <Pressable onPress={() => onDelete(place)} hitSlop={6} style={styles.iconBtn}>
              <Ionicons name="trash-outline" size={17} color={palette.danger} />
            </Pressable>
          </View>
        </View>

        <View style={styles.metaRow}>
          <View style={[styles.pill, { backgroundColor: `${accent}14` }]}>
            <AppText variant="caption" style={{ color: accent, fontSize: 10.5, fontWeight: '700' }}>
              {place.category || 'Vacation'}
            </AppText>
          </View>
          <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
            <Ionicons name="calendar-outline" size={11} color={palette.accentTeal} />
            <AppText variant="caption" style={{ color: palette.text, fontSize: 10.5, fontWeight: '600' }}>
              {formatDate(place.visitDate)}
            </AppText>
          </View>
          {place.amountSpent > 0 ? (
            <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
              <AppText variant="caption" style={{ color: palette.text, fontSize: 10.5, fontWeight: '700' }}>
                {formatCurrency(place.amountSpent)}
              </AppText>
            </View>
          ) : null}
        </View>

        {place.highlights?.length > 0 ? (
          <View style={styles.highlightsRow}>
            {place.highlights.slice(0, 4).map((h, i) => (
              <View key={`${h}-${i}`} style={[styles.highlightTag, { backgroundColor: `${palette.accentTeal}14` }]}>
                <AppText variant="caption" style={{ color: palette.accentTeal, fontSize: 10, fontWeight: '600' }}>
                  #{h}
                </AppText>
              </View>
            ))}
          </View>
        ) : null}

        {place.notes ? (
          <AppText variant="caption" style={[styles.notes, { color: palette.textMuted }]} numberOfLines={2}>
            {place.notes}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 10,
  },
  accentBar: {
    width: 4,
  },
  body: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCol: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontSize: 14.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 4,
  },
  iconBtn: {
    padding: 3,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  highlightsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 7,
  },
  highlightTag: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  notes: {
    marginTop: 6,
    fontSize: 11.5,
    lineHeight: 16,
    fontStyle: 'italic',
  },
});
