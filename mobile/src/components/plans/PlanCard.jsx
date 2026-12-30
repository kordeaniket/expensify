import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrency } from '../../utils/format';

export default function PlanCard({ plan, onToggle, onEdit, onDelete }) {
  const { colors: palette } = useThemeMode();
  const accent = plan.color || palette.accentPurple;
  const doneSubs = (plan.subtasks || []).filter((s) => s.done).length;
  const totalSubs = plan.subtasks?.length || 0;

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          borderLeftColor: plan.isCompleted ? palette.success : accent,
          opacity: plan.isCompleted ? 0.72 : 1,
        },
      ]}
    >
      <Pressable onPress={() => onToggle(plan)} hitSlop={8} style={styles.checkWrap}>
        <View
          style={[
            styles.checkbox,
            { borderColor: plan.isCompleted ? palette.success : palette.primary },
            plan.isCompleted && { backgroundColor: palette.success },
          ]}
        >
          {plan.isCompleted ? <Ionicons name="checkmark" size={13} color="#FFFFFF" /> : null}
        </View>
      </Pressable>

      <View style={styles.mid}>
        <AppText
          style={[
            styles.title,
            { color: plan.isCompleted ? palette.textMuted : palette.text },
            plan.isCompleted && styles.titleDone,
          ]}
          numberOfLines={1}
        >
          {plan.title}
        </AppText>
        <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }} numberOfLines={1}>
          {plan.timeSlot || '09:00 AM'} • {plan.category || 'Work'}
          {plan.priority ? ` • ${plan.priority}` : ''}
          {plan.estimatedBudget > 0 ? ` • ${formatCurrency(plan.estimatedBudget)}` : ''}
          {totalSubs > 0 ? ` • ${doneSubs}/${totalSubs} tasks` : ''}
        </AppText>
      </View>

      <View style={styles.actions}>
        <Pressable onPress={() => onEdit(plan)} hitSlop={6} style={styles.iconBtn}>
          <Ionicons name="create-outline" size={16} color={palette.textMuted} />
        </Pressable>
        <Pressable onPress={() => onDelete(plan)} hitSlop={6} style={styles.iconBtn}>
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
  checkWrap: {
    padding: 2,
  },
  checkbox: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mid: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  titleDone: {
    textDecorationLine: 'line-through',
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    padding: 2,
  },
});
