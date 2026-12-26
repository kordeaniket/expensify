import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrencyExact } from '../../utils/format';
import { colors, radius } from '../../theme';

const PRIORITY_COLORS = {
  High: colors.danger,
  Medium: colors.primary,
  Low: colors.accentTeal,
};

export default function PlanCard({ plan, onToggle, onToggleSubtask, onEdit, onDelete }) {
  const { colors: palette } = useThemeMode();
  const accent = plan.color || palette.accentPurple;
  const priorityColor = PRIORITY_COLORS[plan.priority] || palette.primary;
  const doneSubs = (plan.subtasks || []).filter((s) => s.done).length;
  const totalSubs = plan.subtasks?.length || 0;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border, borderLeftColor: accent },
        plan.isCompleted && styles.cardDone,
      ]}
    >
      <View style={styles.topRow}>
        <Pressable onPress={() => onToggle(plan)} style={styles.checkWrap} hitSlop={8}>
          <View style={[styles.checkbox, { borderColor: palette.primary }, plan.isCompleted && styles.checkboxDone]}>
            {plan.isCompleted ? <Ionicons name="checkmark" size={15} color="#FFFFFF" /> : null}
          </View>
        </Pressable>

        <View style={{ flex: 1 }}>
          <AppText style={[styles.title, { color: plan.isCompleted ? palette.textMuted : palette.text }, plan.isCompleted && styles.titleDone]} numberOfLines={2}>
            {plan.title}
          </AppText>
          {plan.description ? (
            <AppText variant="caption" style={styles.desc} numberOfLines={2}>
              {plan.description}
            </AppText>
          ) : null}
        </View>

        <View style={styles.actions}>
          <Pressable onPress={() => onEdit(plan)} style={styles.iconBtn}>
            <Ionicons name="create-outline" size={18} color={palette.textMuted} />
          </Pressable>
          <Pressable onPress={() => onDelete(plan)} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={18} color={palette.danger} />
          </Pressable>
        </View>
      </View>

      <View style={styles.metaRow}>
        <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
          <Ionicons name="time-outline" size={12} color={palette.accentTeal} />
          <AppText variant="caption" style={[styles.pillText, { color: palette.text }]}>{plan.timeSlot || '09:00 AM'}</AppText>
        </View>

        <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
          <Ionicons name="folder-outline" size={12} color={accent} />
          <AppText variant="caption" style={[styles.pillText, { color: palette.text }]}>{plan.category || 'Work'}</AppText>
        </View>

        <View style={[styles.pill, { backgroundColor: `${priorityColor}20` }]}>
          <AppText variant="caption" style={{ color: priorityColor, fontWeight: '700', fontSize: 11 }}>
            {plan.priority}
          </AppText>
        </View>

        {plan.estimatedBudget > 0 ? (
          <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
            <Ionicons name="wallet-outline" size={12} color={palette.primary} />
            <AppText variant="caption" style={[styles.pillText, { color: palette.text }]}>
              {formatCurrencyExact(plan.estimatedBudget)}
            </AppText>
          </View>
        ) : null}
      </View>

      {totalSubs > 0 ? (
        <View style={[styles.subBox, { borderTopColor: palette.border }]}>
          <AppText variant="caption" style={[styles.subHeader, { color: palette.textMuted }]}>
            Checklist ({doneSubs}/{totalSubs})
          </AppText>
          {plan.subtasks.map((sub) => (
            <Pressable
              key={sub._id}
              onPress={() => onToggleSubtask(plan._id, sub._id)}
              style={styles.subRow}
            >
              <Ionicons
                name={sub.done ? 'checkbox' : 'square-outline'}
                size={17}
                color={sub.done ? palette.success : palette.textMuted}
              />
              <AppText style={[styles.subText, { color: sub.done ? palette.textMuted : palette.text }, sub.done && styles.subTextDone]} numberOfLines={1}>
                {sub.title}
              </AppText>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
  },
  cardDone: {
    opacity: 0.72,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkWrap: {
    marginRight: 12,
    marginTop: 2,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 3,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  desc: {
    lineHeight: 17,
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
    marginLeft: 6,
  },
  iconBtn: {
    padding: 4,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
    paddingLeft: 34,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  pillText: {
    color: colors.text,
    fontSize: 11,
  },
  subBox: {
    marginTop: 10,
    paddingTop: 10,
    paddingLeft: 34,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  subHeader: {
    color: colors.textMuted,
    fontWeight: '700',
    marginBottom: 6,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  subText: {
    fontSize: 13,
    flex: 1,
  },
  subTextDone: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
});
