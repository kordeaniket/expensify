import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AppText,
  Input,
  Button,
  Dropdown,
  DatePicker,
  SegmentPills,
  ColorPicker,
  THEME_COLORS,
} from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { radius } from '../../theme';

const PLAN_MODES = [
  { key: 'daily', label: 'Daily Log' },
  { key: 'weekly', label: 'Weekly Plan' },
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const DEFAULT_MEAL_TYPES = [
  'Breakfast',
  'Pre-Workout',
  'Mid-Morning',
  'Lunch',
  'Evening Snack',
  'Post-Workout',
  'Dinner',
];

const toIsoDate = (val) => {
  if (!val) return new Date().toISOString().slice(0, 10);
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const s = String(val);
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return new Date().toISOString().slice(0, 10);
};

export default function DietMealModal({
  visible,
  editing,
  defaultMode = 'daily',
  defaultDate = '',
  defaultDay = 'Mon',
  mealTypeMasters = [],
  onAddMealType,
  onSave,
  onClose,
  onWarn,
  saving,
}) {
  const { colors: palette } = useThemeMode();
  const [planMode, setPlanMode] = useState(defaultMode);
  const [date, setDate] = useState(defaultDate);
  const [dayOfWeek, setDayOfWeek] = useState(defaultDay);
  const [mealType, setMealType] = useState('Breakfast');
  const [title, setTitle] = useState('');
  const [foodItems, setFoodItems] = useState('');
  const [time, setTime] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');
  const [notes, setNotes] = useState('');
  const [color, setColor] = useState(THEME_COLORS[3] || '#10B981');

  useEffect(() => {
    if (!visible) return;
    if (editing) {
      setPlanMode(editing.planMode || 'daily');
      setDate(editing.date || defaultDate);
      setDayOfWeek(editing.dayOfWeek || defaultDay);
      setMealType(editing.mealType || 'Breakfast');
      setTitle(editing.title || '');
      setFoodItems(editing.foodItems || '');
      setTime(editing.time || '');
      setCalories(editing.calories ? String(editing.calories) : '');
      setProtein(editing.protein ? String(editing.protein) : '');
      setCarbs(editing.carbs ? String(editing.carbs) : '');
      setFats(editing.fats ? String(editing.fats) : '');
      setNotes(editing.notes || '');
      setColor(editing.color || THEME_COLORS[3] || '#10B981');
    } else {
      setPlanMode(defaultMode);
      setDate(defaultDate);
      setDayOfWeek(defaultDay);
      setMealType('Breakfast');
      setTitle('');
      setFoodItems('');
      setTime('');
      setCalories('');
      setProtein('');
      setCarbs('');
      setFats('');
      setNotes('');
      setColor(THEME_COLORS[3] || '#10B981');
    }
  }, [visible, editing, defaultMode, defaultDate, defaultDay]);

  const mealOptions = (() => {
    const names = new Set(DEFAULT_MEAL_TYPES);
    (Array.isArray(mealTypeMasters) ? mealTypeMasters : []).forEach((m) => m?.name && names.add(m.name));
    return Array.from(names).map((n) => ({ label: n, value: n }));
  })();

  const handleSubmit = () => {
    if (!title.trim()) {
      onWarn?.('Meal Title Required', 'Please enter a meal name (e.g. Oats with Banana).');
      return;
    }
    onSave({
      planMode,
      date: planMode === 'daily' ? toIsoDate(date) : '',
      dayOfWeek: planMode === 'weekly' ? dayOfWeek : '',
      mealType: mealType || 'Breakfast',
      title: title.trim(),
      foodItems: foodItems.trim(),
      time: time.trim(),
      calories: Number(calories) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fats: Number(fats) || 0,
      notes: notes.trim(),
      color,
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
          <View style={styles.header}>
            <AppText variant="h2">{editing ? 'Edit Meal' : 'Add Meal'}</AppText>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {!editing ? (
              <View style={{ marginBottom: 14 }}>
                <SegmentPills options={PLAN_MODES} active={planMode} onChange={setPlanMode} />
              </View>
            ) : null}

            {planMode === 'daily' ? (
              <DatePicker label="Date" value={date} onChange={(val) => setDate(toIsoDate(val))} />
            ) : (
              <View style={{ marginBottom: 12 }}>
                <AppText variant="caption" style={[styles.label, { color: palette.textMuted }]}>
                  Day of Week
                </AppText>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayRow}>
                  {DAYS.map((d) => {
                    const active = dayOfWeek === d;
                    return (
                      <Pressable
                        key={d}
                        onPress={() => setDayOfWeek(d)}
                        style={[
                          styles.dayChip,
                          {
                            backgroundColor: active ? palette.primary : palette.surface,
                            borderColor: active ? palette.primary : palette.border,
                          },
                        ]}
                      >
                        <AppText
                          variant="caption"
                          style={{
                            color: active ? '#FFFFFF' : palette.text,
                            fontWeight: active ? '700' : '600',
                          }}
                        >
                          {d}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            <Dropdown
              label="Meal Type"
              value={mealType}
              options={mealOptions}
              onChange={setMealType}
              searchable
              addLabel="+ Add Meal Type"
              onAddNew={async (newName) => {
                await onAddMealType?.(newName);
                setMealType(newName);
              }}
            />

            <Input
              label="Meal Title"
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Oats with Banana & Almonds"
            />

            <Input
              label="Foods / Portion Details"
              value={foodItems}
              onChangeText={setFoodItems}
              placeholder="e.g. 50g oats, 1 banana, 5 almonds, 200ml milk"
            />

            <Input
              label="Time (Optional)"
              value={time}
              onChangeText={setTime}
              placeholder="e.g. 08:30 AM"
            />

            <AppText variant="caption" style={[styles.label, { color: palette.textMuted }]}>
              Nutrition (Optional)
            </AppText>
            <View style={styles.macroGrid}>
              <Input
                label="Calories"
                value={calories}
                onChangeText={setCalories}
                keyboardType="numeric"
                placeholder="kcal"
                containerStyle={styles.macroInput}
              />
              <Input
                label="Protein (g)"
                value={protein}
                onChangeText={setProtein}
                keyboardType="numeric"
                placeholder="g"
                containerStyle={styles.macroInput}
              />
            </View>
            <View style={styles.macroGrid}>
              <Input
                label="Carbs (g)"
                value={carbs}
                onChangeText={setCarbs}
                keyboardType="numeric"
                placeholder="g"
                containerStyle={styles.macroInput}
              />
              <Input
                label="Fats (g)"
                value={fats}
                onChangeText={setFats}
                keyboardType="numeric"
                placeholder="g"
                containerStyle={styles.macroInput}
              />
            </View>

            <Input
              label="Notes / Prep Tips"
              value={notes}
              onChangeText={setNotes}
              placeholder="Substitute options, cooking notes..."
              multiline
              numberOfLines={2}
            />

            <AppText variant="caption" style={[styles.label, { color: palette.textMuted }]}>
              Tag Color
            </AppText>
            <ColorPicker value={color} onChange={setColor} />

            <View style={styles.actions}>
              <Button title="Cancel" variant="secondary" onPress={onClose} />
              <Button
                title={editing ? 'Save Changes' : 'Add Meal'}
                onPress={handleSubmit}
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
    backgroundColor: 'rgba(0,0,0,0.6)',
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
    marginBottom: 14,
  },
  label: {
    fontWeight: '600',
    marginBottom: 6,
  },
  dayRow: {
    gap: 8,
    paddingVertical: 2,
  },
  dayChip: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  macroGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  macroInput: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
    marginBottom: 12,
  },
});
