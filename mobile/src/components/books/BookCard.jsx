import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrency } from '../../utils/format';
import { radius } from '../../theme';

export default function BookCard({ book, onBumpPage, onToggleFavorite, onEdit, onDelete }) {
  const { colors: palette } = useThemeMode();
  const accent = book.color || '#EC4899';
  const statusColor =
    book.status === 'Completed'
      ? palette.success
      : book.status === 'Want to Read'
        ? palette.accentTeal
        : palette.primary;

  const pct =
    book.totalPages > 0
      ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
      : book.status === 'Completed'
        ? 100
        : 0;

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <View style={[styles.accentBar, { backgroundColor: accent }]} />

      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={[styles.iconBadge, { backgroundColor: `${accent}1A` }]}>
            <Ionicons name="book-outline" size={18} color={accent} />
          </View>

          <View style={styles.titleCol}>
            <View style={styles.nameRow}>
              <AppText style={[styles.title, { color: palette.text }]} numberOfLines={1}>
                {book.title}
              </AppText>
              <View style={[styles.ratingPill, { backgroundColor: `${palette.primary}18` }]}>
                <Ionicons name="star" size={11} color={palette.primary} />
                <AppText variant="caption" style={{ color: palette.primary, fontWeight: '800', fontSize: 10.5 }}>
                  {book.rating || 5}
                </AppText>
              </View>
            </View>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11.5 }} numberOfLines={1}>
              {book.author ? `by ${book.author}` : book.genre || 'Book'}
            </AppText>
          </View>

          <View style={styles.actions}>
            <Pressable onPress={() => onToggleFavorite(book)} hitSlop={6} style={styles.iconBtn}>
              <Ionicons
                name={book.isFavorite ? 'heart' : 'heart-outline'}
                size={18}
                color={book.isFavorite ? palette.danger : palette.textMuted}
              />
            </Pressable>
            <Pressable onPress={() => onEdit(book)} hitSlop={6} style={styles.iconBtn}>
              <Ionicons name="create-outline" size={17} color={palette.textMuted} />
            </Pressable>
            <Pressable onPress={() => onDelete(book)} hitSlop={6} style={styles.iconBtn}>
              <Ionicons name="trash-outline" size={17} color={palette.danger} />
            </Pressable>
          </View>
        </View>

        <View style={styles.metaRow}>
          <View style={[styles.pill, { backgroundColor: `${statusColor}1A` }]}>
            <AppText variant="caption" style={{ color: statusColor, fontWeight: '700', fontSize: 10.5 }}>
              {book.status}
            </AppText>
          </View>
          <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
            <AppText variant="caption" style={{ color: palette.text, fontSize: 10.5, fontWeight: '600' }}>
              {book.genre || 'Finance'}
            </AppText>
          </View>
          {book.price > 0 ? (
            <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
              <AppText variant="caption" style={{ color: palette.text, fontSize: 10.5, fontWeight: '700' }}>
                {formatCurrency(book.price)}
              </AppText>
            </View>
          ) : null}
        </View>

        {book.totalPages > 0 ? (
          <View style={styles.progressRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.progressHeader}>
                <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }}>
                  Page {book.currentPage} / {book.totalPages}
                </AppText>
                <AppText variant="caption" style={{ color: accent, fontWeight: '700', fontSize: 11 }}>
                  {pct}%
                </AppText>
              </View>
              <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
                <View style={[styles.fill, { width: `${Math.max(pct, 2)}%`, backgroundColor: accent }]} />
              </View>
            </View>

            {book.status !== 'Completed' ? (
              <Pressable
                onPress={() => onBumpPage(book, 10)}
                style={[styles.bumpBtn, { backgroundColor: `${accent}1A`, borderColor: `${accent}40` }]}
              >
                <AppText variant="caption" style={{ color: accent, fontWeight: '800', fontSize: 11 }}>
                  +10p
                </AppText>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {book.notes ? (
          <AppText variant="caption" style={[styles.notes, { color: palette.textMuted }]} numberOfLines={2}>
            {book.notes}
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
  title: {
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
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 9,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  bumpBtn: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  notes: {
    marginTop: 6,
    fontSize: 11.5,
    lineHeight: 16,
    fontStyle: 'italic',
  },
});
