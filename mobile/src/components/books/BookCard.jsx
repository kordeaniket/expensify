import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Button } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrencyExact } from '../../utils/format';
import { colors, radius } from '../../theme';

const STATUS_COLORS = {
  Reading: colors.primary,
  Completed: colors.success,
  'Want to Read': colors.accentTeal,
};

export default function BookCard({ book, onBumpPage, onToggleFavorite, onEdit, onDelete }) {
  const { colors: palette } = useThemeMode();
  const accent = book.color || '#EC4899';
  const statusColor = STATUS_COLORS[book.status] || palette.primary;
  const pct =
    book.totalPages > 0
      ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
      : book.status === 'Completed'
        ? 100
        : 0;

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border, borderLeftColor: accent }]}>
      <View style={styles.topRow}>
        <View style={styles.titleWrap}>
          <View style={[styles.iconBadge, { backgroundColor: `${accent}20` }]}>
            <Ionicons name="book-outline" size={20} color={accent} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText style={[styles.title, { color: palette.text }]} numberOfLines={1}>{book.title}</AppText>
            {book.author ? (
              <AppText variant="caption" numberOfLines={1}>by {book.author}</AppText>
            ) : null}
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable onPress={() => onToggleFavorite(book)} style={styles.iconBtn} hitSlop={6}>
            <Ionicons
              name={book.isFavorite ? 'heart' : 'heart-outline'}
              size={20}
              color={book.isFavorite ? palette.danger : palette.textMuted}
            />
          </Pressable>
          <Pressable onPress={() => onEdit(book)} style={styles.iconBtn}>
            <Ionicons name="create-outline" size={18} color={palette.textMuted} />
          </Pressable>
          <Pressable onPress={() => onDelete(book)} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={18} color={palette.danger} />
          </Pressable>
        </View>
      </View>

      <View style={styles.metaRow}>
        <View style={[styles.pill, { backgroundColor: `${statusColor}20` }]}>
          <AppText variant="caption" style={{ color: statusColor, fontWeight: '700', fontSize: 11 }}>
            {book.status}
          </AppText>
        </View>
        <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
          <AppText variant="caption" style={{ color: palette.text, fontSize: 11 }}>{book.genre || 'Finance'}</AppText>
        </View>
        {book.price > 0 ? (
          <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
            <AppText variant="caption" style={{ color: palette.text, fontSize: 11 }}>{formatCurrencyExact(book.price)}</AppText>
          </View>
        ) : null}
        <View style={styles.starsInline}>
          <Ionicons name="star" size={13} color={palette.primary} />
          <AppText variant="caption" style={[styles.ratingText, { color: palette.primary }]}>{book.rating || 5}</AppText>
        </View>
      </View>

      {book.totalPages > 0 ? (
        <View style={styles.progressBox}>
          <View style={styles.progressHeader}>
            <AppText variant="caption">
              Page {book.currentPage} of {book.totalPages}
            </AppText>
            <AppText variant="caption" style={{ color: accent, fontWeight: '700' }}>
              {pct}%
            </AppText>
          </View>
          <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
            <View style={[styles.fill, { width: `${Math.max(pct, 2)}%`, backgroundColor: accent }]} />
          </View>
        </View>
      ) : null}

      {book.notes ? (
        <AppText variant="caption" style={styles.notes} numberOfLines={2}>
          {book.notes}
        </AppText>
      ) : null}

      {book.status !== 'Completed' && book.totalPages > 0 ? (
        <View style={[styles.footerRow, { borderTopColor: palette.border }]}>
          <AppText variant="caption">
            {Math.max(0, book.totalPages - book.currentPage)} pages left
          </AppText>
          <Button
            title="+10 Pages"
            size="sm"
            variant="secondary"
            onPress={() => onBumpPage(book, 10)}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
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
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  title: {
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
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  pill: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  pillText: {
    color: colors.text,
    fontSize: 11,
  },
  starsInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginLeft: 2,
  },
  ratingText: {
    color: colors.primary,
    fontWeight: '700',
  },
  progressBox: {
    marginBottom: 8,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  track: {
    height: 6,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  notes: {
    lineHeight: 17,
    fontStyle: 'italic',
    marginBottom: 6,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    marginTop: 4,
  },
});
