import React, { useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
  const { colors: palette } = useThemeMode();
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
      <View style={styles.statRow}>
        <View style={[styles.statCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <AppText variant="caption" style={[styles.statLabel, { color: palette.textMuted }]}>Books in Library</AppText>
          <AppText style={[styles.statValue, { color: '#EC4899' }]}>{stats.totalBooks}</AppText>
          <AppText variant="caption">
            {stats.readingCount} reading • {stats.completedCount} done
          </AppText>
        </View>
        <View style={[styles.statCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <AppText variant="caption" style={[styles.statLabel, { color: palette.textMuted }]}>Pages Read</AppText>
          <AppText style={[styles.statValue, { color: palette.primary }]}>
            {stats.totalPagesRead.toLocaleString('en-IN')}
          </AppText>
          <AppText variant="caption">{stats.wantToReadCount} in wishlist</AppText>
        </View>
      </View>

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
  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
  },
  statLabel: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    marginVertical: 4,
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
