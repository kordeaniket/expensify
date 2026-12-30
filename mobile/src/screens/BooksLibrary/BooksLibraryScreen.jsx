import React, { useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ScreenContainer from '../../components/layout/ScreenContainer';
import { Header, AppText, Input, Button, SegmentPills, AlertDialog, Loader, FadeSlideIn } from '../../components/common';
import BookCard from '../../components/books/BookCard';
import BookFormModal from '../../components/books/BookFormModal';
import useFetch from '../../hooks/useFetch';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
import {
  getBooks,
  getBookSummary,
  createBook,
  updateBook,
  updateBookProgress,
  toggleFavoriteBook,
  deleteBook,
} from '../../services/bookService';
import { colors, radius } from '../../theme';

const STATUS_TABS = [
  { key: 'All', label: 'All' },
  { key: 'Reading', label: 'Reading' },
  { key: 'Completed', label: 'Done' },
  { key: 'Want to Read', label: 'Wishlist' },
];

export default function BooksLibraryScreen({ navigation }) {
  const listRef = useScrollToTop();
  const { colors: palette, isDark } = useThemeMode();
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const books = useFetch(() => getBooks({ status: statusFilter, search }), [statusFilter, search]);
  const summary = useFetch(getBookSummary);

  const [formVisible, setFormVisible] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [saving, setSaving] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const refreshAll = () => {
    books.reload();
    summary.reload();
  };

  const openCreate = () => {
    setEditingBook(null);
    setFormVisible(true);
  };

  const openEdit = (book) => {
    setEditingBook(book);
    setFormVisible(true);
  };

  const handleSave = async (payload) => {
    if (!payload.title) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Book Title Required',
        message: 'Please enter the book title.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }

    setSaving(true);
    try {
      if (editingBook) {
        await updateBook(editingBook._id, payload);
      } else {
        await createBook(payload);
      }
      setFormVisible(false);
      refreshAll();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Save Failed',
        message: e.response?.data?.message || 'Could not save book.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleBumpPage = async (book, delta) => {
    await updateBookProgress(book._id, (book.currentPage || 0) + delta);
    refreshAll();
  };

  const handleToggleFavorite = async (book) => {
    await toggleFavoriteBook(book._id);
    refreshAll();
  };

  const handleDelete = (book) => {
    setAlertState({
      visible: true,
      type: 'danger',
      title: 'Delete Book',
      message: `Remove "${book.title}" from your library?`,
      cancelText: 'Cancel',
      confirmText: 'Delete',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        await deleteBook(book._id);
        refreshAll();
      },
    });
  };

  const stats = summary.data || {
    totalBooks: 0,
    readingCount: 0,
    completedCount: 0,
    wantToReadCount: 0,
    totalPagesRead: 0,
  };

  const listHeader = (
    <View>
      <LinearGradient
        colors={isDark ? ['#2C1630', '#171C30'] : ['#FDF2F8', '#FFFFFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.heroCard,
          { borderColor: isDark ? 'rgba(236, 72, 153, 0.28)' : 'rgba(236, 72, 153, 0.2)' },
        ]}
      >
        <View style={styles.heroTop}>
          <View style={styles.heroTitleRow}>
            <View style={[styles.heroIconPill, { backgroundColor: 'rgba(236, 72, 153, 0.16)' }]}>
              <Ionicons name="book-outline" size={16} color="#EC4899" />
            </View>
            <View>
              <AppText variant="caption" style={[styles.heroLabel, { color: palette.textMuted }]}>
                READING LIBRARY
              </AppText>
              <AppText style={[styles.heroTotal, { color: palette.text }]}>
                {stats.totalBooks} {stats.totalBooks === 1 ? 'Book' : 'Books'}
              </AppText>
            </View>
          </View>

          <View style={[styles.pagesPill, { backgroundColor: `${palette.primary}1C` }]}>
            <Ionicons name="layers-outline" size={13} color={palette.primary} />
            <AppText variant="caption" style={{ color: palette.primary, fontWeight: '800', fontSize: 11 }}>
              {stats.totalPagesRead.toLocaleString('en-IN')} pages
            </AppText>
          </View>
        </View>

        <View
          style={[
            styles.heroDivider,
            { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' },
          ]}
        />

        <View style={styles.heroStatsRow}>
          <View style={styles.heroStatCell}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>READING</AppText>
            <AppText style={[styles.heroStatNum, { color: palette.primary }]}>{stats.readingCount}</AppText>
          </View>
          <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
          <View style={styles.heroStatCell}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>DONE</AppText>
            <AppText style={[styles.heroStatNum, { color: palette.success }]}>{stats.completedCount}</AppText>
          </View>
          <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
          <View style={styles.heroStatCell}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>WISHLIST</AppText>
            <AppText style={[styles.heroStatNum, { color: palette.accentTeal }]}>{stats.wantToReadCount}</AppText>
          </View>
        </View>
      </LinearGradient>

      <Input
        value={search}
        onChangeText={setSearch}
        placeholder="Search books, authors, genres..."
        leftIcon="search-outline"
        rightIcon={search ? 'close-circle' : undefined}
        onRightPress={() => setSearch('')}
      />

      <View style={{ marginBottom: 14 }}>
        <SegmentPills options={STATUS_TABS} active={statusFilter} onChange={setStatusFilter} />
      </View>
    </View>
  );

  return (
    <ScreenContainer>
      <Header
        title="Books Library"
        onLeft={() => navigation.goBack()}
        rightIcon="add-circle-outline"
        onRight={openCreate}
      />

      <View style={{ paddingHorizontal: 16 }}>
        {listHeader}
      </View>

      <FlatList
        ref={listRef}
        data={books.data || []}
        keyExtractor={(item) => item._id}
        refreshing={books.loading}
        onRefresh={refreshAll}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          books.loading ? (
            <Loader text="Loading books..." />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="book-outline" size={42} color={colors.textMuted} />
              <AppText style={styles.emptyTitle}>Your library is empty</AppText>
              <AppText variant="caption">Add books to track reading progress and takeaways</AppText>
            </View>
          )
        }
        renderItem={({ item, index }) => (
          <FadeSlideIn delay={Math.min(index, 8) * 40}>
            <BookCard
              book={item}
              onBumpPage={handleBumpPage}
              onToggleFavorite={handleToggleFavorite}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          </FadeSlideIn>
        )}
      />

      <BookFormModal
        visible={formVisible}
        book={editingBook}
        onClose={() => setFormVisible(false)}
        onSubmit={handleSave}
        saving={saving}
      />

      <AlertDialog {...alertState} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  heroCard: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  heroTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  heroIconPill: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  heroTotal: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 1,
  },
  pagesPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  heroDivider: {
    height: 1,
    marginVertical: 10,
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroStatCell: {
    flex: 1,
    alignItems: 'center',
  },
  heroSep: {
    width: 1,
    height: 24,
  },
  heroStatNum: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 1,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
});
