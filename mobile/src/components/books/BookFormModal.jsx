import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Input, Button, Dropdown, ColorPicker, THEME_COLORS } from '../common';
import useFetch from '../../hooks/useFetch';
import { getMasters, createMaster } from '../../services/masterService';
import { useThemeMode } from '../../context/ThemeContext';
import { colors } from '../../theme';

const STATUSES = ['Want to Read', 'Reading', 'Completed'];

export default function BookFormModal({ visible, book, onClose, onSubmit, saving }) {
  const { colors: palette } = useThemeMode();
  const { data: genreItems, reload: reloadGenres } = useFetch(() => getMasters({ group: 'book_genre' }), [visible]);
  const genreOptions = (genreItems || []).map((g) => g.name);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState('');
  const [status, setStatus] = useState('Reading');
  const [totalPages, setTotalPages] = useState('');
  const [currentPage, setCurrentPage] = useState('');
  const [price, setPrice] = useState('');
  const [rating, setRating] = useState(5);
  const [color, setColor] = useState(THEME_COLORS[7]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (book) {
      setTitle(book.title || '');
      setAuthor(book.author || '');
      setGenre(book.genre || 'Finance');
      setStatus(book.status || 'Reading');
      setTotalPages(book.totalPages ? String(book.totalPages) : '');
      setCurrentPage(book.currentPage ? String(book.currentPage) : '');
      setPrice(book.price ? String(book.price) : '');
      setRating(book.rating || 5);
      setColor(book.color || THEME_COLORS[7]);
      setNotes(book.notes || '');
    } else {
      setTitle('');
      setAuthor('');
      setGenre(genreOptions[0] || '');
      setStatus('Reading');
      setTotalPages('');
      setCurrentPage('0');
      setPrice('');
      setRating(5);
      setColor(THEME_COLORS[7]);
      setNotes('');
    }
  }, [book, visible]);

  const handleSave = () => {
    onSubmit({
      title: title.trim(),
      author: author.trim(),
      genre,
      status,
      totalPages: Number(totalPages) || 0,
      currentPage: Number(currentPage) || 0,
      price: Number(price) || 0,
      rating,
      color,
      notes: notes.trim(),
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <View style={[styles.sheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
          <View style={styles.header}>
            <AppText variant="h2">{book ? 'Edit Book' : 'Add Book'}</AppText>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Input
              label="Book Title"
              value={title}
              onChangeText={setTitle}
              placeholder="E.g. The Psychology of Money, Atomic Habits"
            />

            <Input
              label="Author"
              value={author}
              onChangeText={setAuthor}
              placeholder="E.g. Morgan Housel"
            />

            <View style={styles.row}>
              <Dropdown
                label="Genre"
                value={genre}
                options={genreOptions}
                onChange={setGenre}
                placeholder="Select genre"
                searchable
                addLabel="+ Add Book Genre"
                onAddNew={async (newName) => {
                  const created = await createMaster({ group: 'book_genre', name: newName });
                  await reloadGenres();
                  setGenre(created.name);
                }}
                containerStyle={{ flex: 1 }}
              />
              <Dropdown label="Status" value={status} options={STATUSES} onChange={setStatus} containerStyle={{ flex: 1 }} />
            </View>

            <View style={styles.row}>
              <Input
                label="Total Pages"
                value={totalPages}
                onChangeText={setTotalPages}
                placeholder="250"
                keyboardType="number-pad"
                containerStyle={{ flex: 1 }}
              />
              <Input
                label="Current Page"
                value={currentPage}
                onChangeText={setCurrentPage}
                placeholder="0"
                keyboardType="number-pad"
                containerStyle={{ flex: 1 }}
              />
            </View>

            <Input
              label="Book Price (INR, Optional)"
              value={price}
              onChangeText={setPrice}
              placeholder="0.00"
              keyboardType="decimal-pad"
            />

            <AppText variant="caption" style={styles.fieldLabel}>Rating</AppText>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable key={n} onPress={() => setRating(n)} hitSlop={6}>
                  <Ionicons
                    name={n <= rating ? 'star' : 'star-outline'}
                    size={26}
                    color={colors.primary}
                  />
                </Pressable>
              ))}
            </View>

            <AppText variant="caption" style={styles.fieldLabel}>Accent Color</AppText>
            <ColorPicker value={color} onChange={setColor} />

            <Input
              label="Key Takeaways / Notes"
              value={notes}
              onChangeText={setNotes}
              placeholder="Write your favorite quotes or summary..."
              multiline
              numberOfLines={3}
              style={{ minHeight: 74, textAlignVertical: 'top' }}
            />

            <View style={styles.actions}>
              <Button title="Cancel" variant="secondary" onPress={onClose} />
              <Button
                title={book ? 'Save Changes' : 'Add to Library'}
                onPress={handleSave}
                loading={saving}
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: colors.border,
    padding: 20,
    maxHeight: '92%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  fieldLabel: {
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: 6,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
    marginBottom: 12,
  },
});
