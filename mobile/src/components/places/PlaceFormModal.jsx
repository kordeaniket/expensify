import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Pressable,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Input, Button, Dropdown, DatePicker } from '../common';
import useFetch from '../../hooks/useFetch';
import { getMasters, createMaster } from '../../services/masterService';
import { useThemeMode } from '../../context/ThemeContext';
import { colors, radius } from '../../theme';

export default function PlaceFormModal({ visible, place, onClose, onSubmit, saving }) {
  const { colors: palette } = useThemeMode();
  const { data: catItems, reload: reloadCats } = useFetch(() => getMasters({ group: 'place_category' }), [visible]);
  const categoryOptions = (catItems || []).map((c) => c.name);

  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('India');
  const [category, setCategory] = useState('');
  const [visitDate, setVisitDate] = useState(new Date());
  const [rating, setRating] = useState(5);
  const [amountSpent, setAmountSpent] = useState('');
  const [highlights, setHighlights] = useState([]);
  const [highlightInput, setHighlightInput] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (place) {
      setName(place.name || '');
      setCity(place.city || '');
      setCountry(place.country || 'India');
      setCategory(place.category || 'Vacation');
      setVisitDate(place.visitDate ? new Date(place.visitDate) : new Date());
      setRating(place.rating || 5);
      setAmountSpent(place.amountSpent ? String(place.amountSpent) : '');
      setHighlights(place.highlights || []);
      setNotes(place.notes || '');
    } else {
      setName('');
      setCity('');
      setCountry('India');
      setCategory(categoryOptions[0] || '');
      setVisitDate(new Date());
      setRating(5);
      setAmountSpent('');
      setHighlights([]);
      setNotes('');
    }
    setHighlightInput('');
  }, [place, visible]);

  const addHighlight = () => {
    const trimmed = highlightInput.trim();
    if (!trimmed) return;
    if (!highlights.includes(trimmed)) setHighlights((prev) => [...prev, trimmed]);
    setHighlightInput('');
  };

  const removeHighlight = (idx) => {
    setHighlights((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    onSubmit({
      name: name.trim(),
      city: city.trim(),
      country: country.trim() || 'India',
      category,
      visitDate: visitDate instanceof Date ? visitDate.toISOString() : visitDate,
      rating,
      amountSpent: Number(amountSpent) || 0,
      highlights,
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
            <AppText variant="h2">{place ? 'Edit Visited Place' : 'Add Visited Place'}</AppText>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Input
              label="Place Name"
              value={name}
              onChangeText={setName}
              placeholder="E.g. Manali, Marine Drive, Taj Mahal"
            />

            <View style={styles.row}>
              <Input
                label="City / State"
                value={city}
                onChangeText={setCity}
                placeholder="E.g. Himachal"
                containerStyle={{ flex: 1 }}
              />
              <Input
                label="Country"
                value={country}
                onChangeText={setCountry}
                placeholder="India"
                containerStyle={{ flex: 1 }}
              />
            </View>

            <View style={styles.row}>
              <Dropdown
                label="Category"
                value={category}
                options={categoryOptions}
                onChange={setCategory}
                placeholder="Select category"
                searchable
                addLabel="+ Add Place Category"
                onAddNew={async (newName) => {
                  const created = await createMaster({ group: 'place_category', name: newName });
                  await reloadCats();
                  setCategory(created.name);
                }}
                containerStyle={{ flex: 1 }}
              />
              <DatePicker
                label="Visit Date"
                value={visitDate}
                onChange={setVisitDate}
                containerStyle={{ flex: 1 }}
              />
            </View>

            <Input
              label="Trip Cost / Amount Spent (INR)"
              value={amountSpent}
              onChangeText={setAmountSpent}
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

            <AppText variant="caption" style={styles.fieldLabel}>Highlights / Memories</AppText>
            <View style={styles.tagInputRow}>
              <TextInput
                value={highlightInput}
                onChangeText={setHighlightInput}
                onSubmitEditing={addHighlight}
                placeholder="Add highlight (e.g. Snowfall, Sunset)"
                placeholderTextColor={colors.textMuted}
                style={styles.tagInput}
                returnKeyType="done"
              />
              <Button title="Add" variant="secondary" size="sm" onPress={addHighlight} />
            </View>

            {highlights.length > 0 ? (
              <View style={styles.tagWrap}>
                {highlights.map((h, idx) => (
                  <Pressable key={`${h}-${idx}`} onPress={() => removeHighlight(idx)} style={styles.tag}>
                    <AppText variant="caption" style={styles.tagText}>#{h}</AppText>
                    <Ionicons name="close" size={14} color={colors.danger} />
                  </Pressable>
                ))}
              </View>
            ) : null}

            <Input
              label="Notes / Experience"
              value={notes}
              onChangeText={setNotes}
              placeholder="Write about your trip..."
              multiline
              numberOfLines={3}
              style={{ minHeight: 74, textAlignVertical: 'top' }}
            />

            <View style={styles.actions}>
              <Button title="Cancel" variant="secondary" onPress={onClose} />
              <Button
                title={place ? 'Save Changes' : 'Save Place'}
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
  tagInputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  tagInput: {
    flex: 1,
    backgroundColor: colors.surface,
    color: colors.text,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  tagText: {
    color: colors.accentTeal,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
    marginBottom: 12,
  },
});
