import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrency } from '../../utils/format';

export default function GoalCard({ goal, onContribute, onEdit, onDelete }) {
  const { colors: palette } = useThemeMode();
  const goalType = goal.goalType || 'savings';
  const isSavings = goalType === 'savings';
  const isMilestone = goalType === 'milestone';
  const accent = goal.color || palette.primary;
  const pct = goal.targetAmount > 0
    ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100))
    : 0;
  const isCompleted = goal.status === 'Completed' || pct >= 100;
  const barColor = isCompleted ? palette.success : accent;

  const iconName = isCompleted
    ? 'checkmark-circle-outline'
    : isMilestone
      ? 'flag-outline'
      : isSavings
        ? 'wallet-outline'
        : 'stats-chart-outline';

  const progressText = isSavings
    ? `${formatCurrency(goal.savedAmount)} / ${formatCurrency(goal.targetAmount)}`
    : isMilestone
      ? 'Milestone goal'
      : `${goal.savedAmount || 0} / ${goal.targetAmount || 0} ${goal.unit || 'units'}`;

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          borderLeftColor: barColor,
        },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: `${barColor}1A` }]}>
        <Ionicons name={iconName} size={16} color={barColor} />
      </View>

      <View style={styles.mid}>
        <View style={styles.titleRow}>
          <AppText style={[styles.title, { color: palette.text }]} numberOfLines={1}>
            {goal.title}
          </AppText>
          <AppText variant="caption" style={{ color: barColor, fontWeight: '800', fontSize: 10.5 }}>
            {pct}%
          </AppText>
        </View>
        <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }} numberOfLines={1}>
          {goal.category} • {progressText}
        </AppText>
        <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
          <View style={[styles.fill, { width: `${Math.max(pct, 2)}%`, backgroundColor: barColor }]} />
        </View>
      </View>

      <View style={styles.right}>
        <Pressable
          onPress={() => onContribute(goal)}
          hitSlop={6}
          style={[styles.addBtn, { backgroundColor: `${barColor}1A` }]}
        >
          <Ionicons name={isMilestone ? 'checkmark' : 'add'} size={16} color={barColor} />
        </Pressable>
        <Pressable onPress={() => onEdit(goal)} hitSlop={6} style={styles.iconBtn}>
          <Ionicons name="create-outline" size={16} color={palette.textMuted} />
        </Pressable>
        <Pressable onPress={() => onDelete(goal)} hitSlop={6} style={styles.iconBtn}>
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
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mid: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  track: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 3,
  },
  fill: {
    height: '100%',
    borderRadius: 2,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addBtn: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtn: {
    padding: 2,
  },
});
