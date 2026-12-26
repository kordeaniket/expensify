import React, { useState, useEffect } from 'react';
import { Modal, View, Pressable, ScrollView, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Input, Button, Dropdown, DatePicker, ColorPicker, THEME_COLORS } from '../common';
import useFetch from '../../hooks/useFetch';
import { getMasters, createMaster } from '../../services/masterService';
import { useThemeMode } from '../../context/ThemeContext';
import { colors } from '../../theme';

const PRIORITIES = ['High', 'Medium', 'Low'];

export default function GoalFormModal({ visible, goal, onClose, onSubmit, saving }) {
  const { colors: palette } = useThemeMode();
  const { data: catItems, reload: reloadCats } = useFetch(() => getMasters({ group: 'goal_category' }), [visible]);
  const categoryOptions = (catItems || []).map((c) => c.name);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const [targetDate, setTargetDate] = useState(new Date(Date.now() + 90 * 86400000));
  const [priority, setPriority] = useState('Medium');
  const [color, setColor] = useState(THEME_COLORS[2]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (goal) {
      setTitle(goal.title || '');
      setCategory(goal.category || 'Emergency Fund');
      setTargetAmount(String(goal.targetAmount || ''));
      setSavedAmount(String(goal.savedAmount || 0));
      setTargetDate(goal.targetDate ? new Date(goal.targetDate) : new Date(Date.now() + 90 * 86400000));
      setPriority(goal.priority || 'Medium');
      setColor(goal.color || THEME_COLORS[2]);
      setNotes(goal.notes || '');
    } else {
      setTitle('');
      setCategory(categoryOptions[0] || '');
      setTargetAmount('');
      setSavedAmount('0');
      setTargetDate(new Date(Date.now() + 90 * 86400000));
      setPriority('Medium');
      setColor(THEME_COLORS[2]);
      setNotes('');
    }
  }, [goal, visible]);

  const handlePressSave = () => {
    onSubmit({
      title: title.trim(),
      category,
      targetAmount: Number(targetAmount),
      savedAmount: Number(savedAmount) || 0,
      targetDate: targetDate instanceof Date ? targetDate.toISOString() : targetDate,
      priority,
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
            <AppText variant="h2">{goal ? 'Edit Savings Goal' : 'Create Savings Goal'}</AppText>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Input
              label="Goal Title"
              value={title}
              onChangeText={setTitle}
              placeholder="E.g. Emergency Fund, Europe Trip, New Laptop"
            />

            <Dropdown
              label="Goal Category"
              value={category}
              options={categoryOptions}
              onChange={setCategory}
              placeholder="Select category"
              searchable
              addLabel="+ Add Goal Category"
              onAddNew={async (newName) => {
                const created = await createMaster({ group: 'goal_category', name: newName });
                await reloadCats();
                setCategory(created.name);
              }}
            />

            <View style={styles.row}>
              <Input
                label="Target Amount (INR)"
                value={targetAmount}
                onChangeText={setTargetAmount}
                placeholder="100000"
                keyboardType="decimal-pad"
                containerStyle={{ flex: 1 }}
              />
              <Input
                label="Initial Saved (INR)"
                value={savedAmount}
                onChangeText={setSavedAmount}
                placeholder="0"
                keyboardType="decimal-pad"
                containerStyle={{ flex: 1 }}
              />
            </View>

            <View style={styles.row}>
              <DatePicker
                label="Target Date"
                value={targetDate}
                onChange={setTargetDate}
                containerStyle={{ flex: 1 }}
              />
              <Dropdown
                label="Priority"
                value={priority}
                options={PRIORITIES}
                onChange={setPriority}
                containerStyle={{ flex: 1 }}
              />
            </View>

            <AppText variant="caption" style={styles.fieldLabel}>Theme Color</AppText>
            <ColorPicker value={color} onChange={setColor} />

            <Input
              label="Notes / Motivation"
              value={notes}
              onChangeText={setNotes}
              placeholder="Why this goal matters..."
              multiline
              numberOfLines={3}
              style={{ minHeight: 74, textAlignVertical: 'top' }}
            />

            <View style={styles.actions}>
              <Button title="Cancel" variant="secondary" onPress={onClose} />
              <Button
                title={goal ? 'Save Changes' : 'Create Goal'}
                onPress={handlePressSave}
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
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    marginBottom: 12,
  },
});
