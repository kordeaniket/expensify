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
import { AppText, Input, Button, Dropdown, DatePicker, ColorPicker, THEME_COLORS } from '../common';
import useFetch from '../../hooks/useFetch';
import { getMasters, createMaster } from '../../services/masterService';
import { useThemeMode } from '../../context/ThemeContext';
import { colors, radius } from '../../theme';

const PRIORITIES = ['High', 'Medium', 'Low'];
const TIME_SLOTS = [
  '06:00 AM', '08:00 AM', '09:00 AM', '10:30 AM',
  '12:00 PM', '02:00 PM', '04:00 PM', '06:00 PM', '08:00 PM',
];

export default function PlanFormModal({ visible, plan, defaultDate, onClose, onSubmit, saving }) {
  const { colors: palette } = useThemeMode();
  const { data: catItems, reload: reloadCats } = useFetch(() => getMasters({ group: 'plan_category' }), [visible]);
  const categoryOptions = (catItems || []).map((c) => c.name);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(defaultDate || new Date());
  const [timeSlot, setTimeSlot] = useState('09:00 AM');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [color, setColor] = useState(THEME_COLORS[6]);
  const [subtasks, setSubtasks] = useState([]);
  const [subInput, setSubInput] = useState('');

  useEffect(() => {
    if (plan) {
      setTitle(plan.title || '');
      setDescription(plan.description || '');
      setDate(plan.date ? new Date(plan.date) : defaultDate || new Date());
      setTimeSlot(plan.timeSlot || '09:00 AM');
      setCategory(plan.category || 'Work');
      setPriority(plan.priority || 'Medium');
      setEstimatedBudget(plan.estimatedBudget ? String(plan.estimatedBudget) : '');
      setColor(plan.color || THEME_COLORS[6]);
      setSubtasks(plan.subtasks || []);
    } else {
      setTitle('');
      setDescription('');
      setDate(defaultDate || new Date());
      setTimeSlot('09:00 AM');
      setCategory(categoryOptions[0] || '');
      setPriority('Medium');
      setEstimatedBudget('');
      setColor(THEME_COLORS[6]);
      setSubtasks([]);
    }
    setSubInput('');
  }, [plan, defaultDate, visible]);

  const addSubtask = () => {
    const trimmed = subInput.trim();
    if (!trimmed) return;
    setSubtasks((prev) => [...prev, { title: trimmed, done: false }]);
    setSubInput('');
  };

  const removeSubtask = (idx) => {
    setSubtasks((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      date: date instanceof Date ? date.toISOString() : date,
      timeSlot,
      category,
      priority,
      estimatedBudget: Number(estimatedBudget) || 0,
      color,
      subtasks,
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
            <AppText variant="h2">{plan ? 'Edit Daily Plan' : 'Add Daily Plan'}</AppText>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Input
              label="Plan Title"
              value={title}
              onChangeText={setTitle}
              placeholder="E.g. Pay electricity bill, Client meeting, Gym"
            />

            <Input
              label="Notes / Description"
              value={description}
              onChangeText={setDescription}
              placeholder="Add details or agenda..."
              multiline
              numberOfLines={2}
              style={{ minHeight: 62, textAlignVertical: 'top' }}
            />

            <View style={styles.row}>
              <DatePicker label="Plan Date" value={date} onChange={setDate} containerStyle={{ flex: 1 }} />
              <Dropdown label="Time Slot" value={timeSlot} options={TIME_SLOTS} onChange={setTimeSlot} containerStyle={{ flex: 1 }} />
            </View>

            <View style={styles.row}>
              <Dropdown
                label="Category"
                value={category}
                options={categoryOptions}
                onChange={setCategory}
                placeholder="Select category"
                searchable
                addLabel="+ Add Plan Category"
                onAddNew={async (newName) => {
                  const created = await createMaster({ group: 'plan_category', name: newName });
                  await reloadCats();
                  setCategory(created.name);
                }}
                containerStyle={{ flex: 1 }}
              />
              <Dropdown label="Priority" value={priority} options={PRIORITIES} onChange={setPriority} containerStyle={{ flex: 1 }} />
            </View>

            <Input
              label="Estimated Budget (INR, Optional)"
              value={estimatedBudget}
              onChangeText={setEstimatedBudget}
              placeholder="0.00"
              keyboardType="decimal-pad"
            />

            <AppText variant="caption" style={styles.fieldLabel}>Accent Color</AppText>
            <ColorPicker value={color} onChange={setColor} />

            <AppText variant="caption" style={styles.fieldLabel}>Subtasks / Checklist</AppText>
            <View style={styles.subInputRow}>
              <TextInput
                value={subInput}
                onChangeText={setSubInput}
                onSubmitEditing={addSubtask}
                placeholder="Add step (e.g. Call vendor)"
                placeholderTextColor={palette.textMuted}
                style={[styles.subInput, { backgroundColor: palette.surface, color: palette.text, borderColor: palette.border }]}
                returnKeyType="done"
              />
              <Button title="Add" variant="secondary" size="sm" onPress={addSubtask} />
            </View>

            {subtasks.length > 0 ? (
              <View style={[styles.subList, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                {subtasks.map((s, idx) => (
                  <View key={`${s.title}-${idx}`} style={styles.subItem}>
                    <AppText style={styles.subItemText} numberOfLines={1}>• {s.title}</AppText>
                    <Pressable onPress={() => removeSubtask(idx)} hitSlop={6}>
                      <Ionicons name="close-circle" size={18} color={colors.danger} />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}

            <View style={styles.actions}>
              <Button title="Cancel" variant="secondary" onPress={onClose} />
              <Button
                title={plan ? 'Save Changes' : 'Create Plan'}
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
  subInputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  subInput: {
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
  subList: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 10,
    marginBottom: 14,
    gap: 6,
  },
  subItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subItemText: {
    fontSize: 13,
    flex: 1,
    marginRight: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
    marginBottom: 12,
  },
});
