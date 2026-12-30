import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';

export default function BookCard({ book, onBumpPage, onToggleFavorite, onEdit, onDelete }) {
  const { colors: palette } = useThemeMode();
  const accent = book.color || '#EC4899';
  const pct =
    book.totalPages > 0
      ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
      : book.status === 'Completed'
        ? 100
        : 0;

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
        <Ionicons name="book-outline" size={16} color={accent} />
      </View>

      <View style={styles.mid}>
        <View style={styles.titleRow}>
          <AppText style={[styles.title, { color: palette.text }]} numberOfLines={1}>
            {book.title}
          </AppText>
          <Ionicons name="star" size={11} color={palette.primary} />
          <AppText variant="caption" style={{ color: palette.primary, fontWeight: '800', fontSize: 10.5 }}>
            {book.rating || 5}
          </AppText>
        </View>
        <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }} numberOfLines={1}>
          {book.author ? `${book.author} • ` : ''}
          {book.status}
          {book.totalPages > 0 ? ` • ${book.currentPage}/${book.totalPages}p (${pct}%)` : ''}
        </AppText>
        {book.totalPages > 0 ? (
          <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
            <View style={[styles.fill, { width: `${Math.max(pct, 2)}%`, backgroundColor: accent }]} />
          </View>
        ) : null}
      </View>

      <View style={styles.actions}>
        {book.status !== 'Completed' && book.totalPages > 0 ? (
          <Pressable
            onPress={() => onBumpPage(book, 10)}
            hitSlop={6}
            style={[styles.bumpBtn, { backgroundColor: `${accent}1A` }]}
          >
            <AppText variant="caption" style={{ color: accent, fontWeight: '800', fontSize: 10 }}>
              +10
            </AppText>
          </Pressable>
        ) : null}
        <Pressable onPress={() => onToggleFavorite(book)} hitSlop={6} style={styles.iconBtn}>
          <Ionicons
            name={book.isFavorite ? 'heart' : 'heart-outline'}
            size={16}
            color={book.isFavorite ? palette.danger : palette.textMuted}
          />
        </Pressable>
        <Pressable onPress={() => onEdit(book)} hitSlop={6} style={styles.iconBtn}>
          <Ionicons name="create-outline" size={16} color={palette.textMuted} />
        </Pressable>
        <Pressable onPress={() => onDelete(book)} hitSlop={6} style={styles.iconBtn}>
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
  track: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 3,
  },
  fill: {
    height: '100%',
    borderRadius: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bumpBtn: {
    borderRadius: 7,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  iconBtn: {
    padding: 2,
  },
});
