import React, { useState, useEffect } from 'react';
import { Modal, View, Pressable, ScrollView, KeyboardAvoidingView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Input, Button, Dropdown, DatePicker, ColorPicker, THEME_COLORS } from '../common';
import useFetch from '../../hooks/useFetch';
import { getMasters, createMaster } from '../../services/masterService';
import { useThemeMode } from '../../context/ThemeContext';
import { radius } from '../../theme';

const PRIORITIES = ['High', 'Medium', 'Low'];

const GOAL_TYPES = [
  { key: 'savings', label: 'Money (₹)', icon: 'wallet-outline' },
  { key: 'numeric', label: 'Target', icon: 'stats-chart-outline' },
  { key: 'milestone', label: 'Milestone', icon: 'flag-outline' },
];

const UNIT_PRESETS = ['kg', 'km', 'books', 'days', 'hrs', 'reps', 'pages'];

export default function GoalFormModal({ visible, goal, onClose, onSubmit, saving }) {
  const { colors: palette } = useThemeMode();
  const { data: catItems, reload: reloadCats } = useFetch(() => getMasters({ group: 'goal_category' }), [visible]);
  const categoryOptions = (Array.isArray(catItems) ? catItems : []).map((c) => c.name);

  const [goalType, setGoalType] = useState('savings');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [unit, setUnit] = useState('kg');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const [targetDate, setTargetDate] = useState(new Date(Date.now() + 90 * 86400000));
  const [priority, setPriority] = useState('Medium');
  const [color, setColor] = useState(THEME_COLORS[2]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!visible) return;
    if (goal) {
      setGoalType(goal.goalType || 'savings');
      setTitle(goal.title || '');
      setCategory(goal.category || 'Personal');
      setUnit(goal.unit && goal.unit !== 'INR' && goal.unit !== '%' ? goal.unit : 'kg');
      setTargetAmount(goal.targetAmount !== undefined ? String(goal.targetAmount) : '');
      setSavedAmount(String(goal.savedAmount || 0));
      setTargetDate(goal.targetDate ? new Date(goal.targetDate) : new Date(Date.now() + 90 * 86400000));
      setPriority(goal.priority || 'Medium');
      setColor(goal.color || THEME_COLORS[2]);
      setNotes(goal.notes || '');
    } else {
      setGoalType('savings');
      setTitle('');
      setCategory(categoryOptions[0] || '');
      setUnit('kg');
      setTargetAmount('');
      setSavedAmount('0');
      setTargetDate(new Date(Date.now() + 90 * 86400000));
      setPriority('Medium');
      setColor(THEME_COLORS[2]);
      setNotes('');
    }
  }, [goal, visible]);

  const handlePressSave = () => {
    const isMilestone = goalType === 'milestone';
    onSubmit({
      title: title.trim(),
      category: category || 'Personal',
      goalType,
      unit: isMilestone ? '%' : goalType === 'numeric' ? (unit.trim() || 'units') : 'INR',
      targetAmount: isMilestone ? 100 : Number(targetAmount),
      savedAmount: isMilestone ? Math.min(100, Math.max(0, Number(savedAmount) || 0)) : Math.max(0, Number(savedAmount) || 0),
      targetDate: targetDate instanceof Date ? targetDate.toISOString() : targetDate,
      priority,
      color,
      notes: notes.trim(),
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
          <View style={styles.header}>
            <AppText variant="h2" style={{ color: palette.text }}>
              {goal ? 'Edit Goal' : 'Create Goal'}
            </AppText>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {/* Goal Type Selector */}
            <AppText variant="caption" style={[styles.fieldLabel, { color: palette.textMuted }]}>
              Goal Type
            </AppText>
            <View style={styles.typeRow}>
              {GOAL_TYPES.map((t) => {
                const active = goalType === t.key;
                return (
                  <Pressable
                    key={t.key}
                    onPress={() => setGoalType(t.key)}
                    style={[
                      styles.typeChip,
                      {
                        backgroundColor: active ? palette.primary : palette.surface,
                        borderColor: active ? palette.primary : palette.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={t.icon}
                      size={14}
                      color={active ? '#FFFFFF' : palette.textMuted}
                    />
                    <AppText
                      variant="caption"
                      style={{
                        color: active ? '#FFFFFF' : palette.text,
                        fontWeight: active ? '700' : '600',
                        fontSize: 11.5,
                      }}
                    >
                      {t.label}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>

            <Input
              label="Goal Title"
              value={title}
              onChangeText={setTitle}
              placeholder={
                goalType === 'savings'
                  ? 'E.g. Emergency Fund, New Car, Trip'
                  : goalType === 'numeric'
                    ? 'E.g. Lose 10 kg, Read 12 books, Run 100 km'
                    : 'E.g. Learn Guitar, Get Promoted, Build Habit'
              }
            />

            <Dropdown
              label="Category"
              value={category}
              options={categoryOptions}
              onChange={setCategory}
              placeholder="Select or add category"
              searchable
              addLabel="+ Add Goal Category"
              onAddNew={async (newName) => {
                const created = await createMaster({ group: 'goal_category', name: newName });
                await reloadCats();
                setCategory(created.name);
              }}
            />

            {goalType === 'numeric' ? (
              <View style={{ marginBottom: 12 }}>
                <AppText variant="caption" style={[styles.fieldLabel, { color: palette.textMuted }]}>
                  Unit
                </AppText>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.unitRow}>
                  {UNIT_PRESETS.map((u) => {
                    const active = unit === u;
                    return (
                      <Pressable
                        key={u}
                        onPress={() => setUnit(u)}
                        style={[
                          styles.unitChip,
                          {
                            backgroundColor: active ? palette.surfaceAlt : palette.surface,
                            borderColor: active ? palette.primary : palette.border,
                          },
                        ]}
                      >
                        <AppText
                          variant="caption"
                          style={{ color: active ? palette.primary : palette.textMuted, fontWeight: '700' }}
                        >
                          {u}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </ScrollView>
                <Input
                  value={unit}
                  onChangeText={setUnit}
                  placeholder="Or type custom unit (e.g. sessions)"
                  containerStyle={{ marginBottom: 0, marginTop: 8 }}
                />
              </View>
            ) : null}

            {goalType === 'milestone' ? (
              <Input
                label="Current Progress (%)"
                value={savedAmount}
                onChangeText={setSavedAmount}
                placeholder="0 - 100"
                keyboardType="decimal-pad"
              />
            ) : (
              <View style={styles.row}>
                <Input
                  label={goalType === 'savings' ? 'Target Amount (INR)' : `Target (${unit || 'units'})`}
                  value={targetAmount}
                  onChangeText={setTargetAmount}
                  placeholder={goalType === 'savings' ? '100000' : '10'}
                  keyboardType="decimal-pad"
                  containerStyle={{ flex: 1 }}
                />
                <Input
                  label={goalType === 'savings' ? 'Initial Saved (INR)' : `Current (${unit || 'units'})`}
                  value={savedAmount}
                  onChangeText={setSavedAmount}
                  placeholder="0"
                  keyboardType="decimal-pad"
                  containerStyle={{ flex: 1 }}
                />
              </View>
            )}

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

            <AppText variant="caption" style={[styles.fieldLabel, { color: palette.textMuted }]}>
              Theme Color
            </AppText>
            <ColorPicker value={color} onChange={setColor} />

            <Input
              label="Notes / Action Plan"
              value={notes}
              onChangeText={setNotes}
              placeholder="Why this goal matters or steps to achieve it..."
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    padding: 20,
    maxHeight: '92%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  typeChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingVertical: 9,
    paddingHorizontal: 8,
  },
  unitRow: {
    gap: 6,
  },
  unitChip: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  fieldLabel: {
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
