import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Button } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrencyExact, formatDate } from '../../utils/format';
import { colors, radius } from '../../theme';

const PRIORITY_COLORS = {
  High: colors.danger,
  Medium: colors.primary,
  Low: colors.accentTeal,
};

export default function GoalCard({ goal, onContribute, onEdit, onDelete }) {
  const { colors: palette } = useThemeMode();
  const accent = goal.color || palette.primary;
  const pct = goal.targetAmount > 0
    ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100))
    : 0;
  const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
  const isCompleted = goal.status === 'Completed' || pct >= 100;

  let daysLeft = null;
  let suggestedMonthly = null;
  if (goal.targetDate && !isCompleted) {
    const diffMs = new Date(goal.targetDate).getTime() - Date.now();
    daysLeft = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    const monthsLeft = Math.max(1, Math.ceil(daysLeft / 30));
    suggestedMonthly = remaining / monthsLeft;
  }

  const priorityColor = PRIORITY_COLORS[goal.priority] || palette.primary;

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }, isCompleted && styles.cardDone]}>
      <View style={styles.topRow}>
        <View style={styles.titleWrap}>
          <View style={[styles.dot, { backgroundColor: accent }]} />
          <View style={{ flex: 1 }}>
            <AppText style={[styles.title, { color: palette.text }]} numberOfLines={1}>{goal.title}</AppText>
            <View style={styles.badgeRow}>
              <View style={[styles.catPill, { backgroundColor: palette.surfaceAlt }]}>
                <AppText variant="caption" style={{ color: palette.text, fontSize: 11 }}>{goal.category}</AppText>
              </View>
              <View style={[styles.priorityPill, { backgroundColor: `${priorityColor}20` }]}>
                <AppText variant="caption" style={{ color: priorityColor, fontWeight: '700' }}>
                  {goal.priority}
                </AppText>
              </View>
              {isCompleted ? (
                <View style={styles.donePill}>
                  <Ionicons name="checkmark-circle" size={12} color={palette.success} />
                  <AppText variant="caption" style={[styles.doneText, { color: palette.success }]}>Completed</AppText>
                </View>
              ) : null}
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable onPress={() => onEdit(goal)} style={styles.iconBtn}>
            <Ionicons name="create-outline" size={18} color={palette.textMuted} />
          </Pressable>
          <Pressable onPress={() => onDelete(goal)} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={18} color={palette.danger} />
          </Pressable>
        </View>
      </View>

      <View style={styles.amountRow}>
        <AppText style={[styles.savedAmt, { color: accent }]}>
          {formatCurrencyExact(goal.savedAmount)}
        </AppText>
        <AppText variant="caption">of {formatCurrencyExact(goal.targetAmount)} ({pct}%)</AppText>
      </View>

      <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
        <View style={[styles.fill, { width: `${Math.max(pct, 2)}%`, backgroundColor: isCompleted ? palette.success : accent }]} />
      </View>

      <View style={styles.insightsRow}>
        {!isCompleted ? (
          <AppText variant="caption">
            Left: <AppText variant="caption" style={{ color: palette.text, fontWeight: '700' }}>{formatCurrencyExact(remaining)}</AppText>
          </AppText>
        ) : (
          <AppText variant="caption" style={{ color: palette.success, fontWeight: '600' }}>
            Goal reached!
          </AppText>
        )}

        {daysLeft !== null ? (
          <AppText variant="caption">
            {daysLeft}d left • ~{formatCurrencyExact(suggestedMonthly)}/mo
          </AppText>
        ) : goal.targetDate ? (
          <AppText variant="caption">Target: {formatDate(goal.targetDate)}</AppText>
        ) : null}
      </View>

      {goal.notes ? (
        <AppText variant="caption" style={styles.notes} numberOfLines={2}>
          {goal.notes}
        </AppText>
      ) : null}

      <View style={[styles.footerRow, { borderTopColor: palette.border }]}>
        <AppText variant="caption">
          {goal.contributions?.length || 0} contributions
        </AppText>
        <Button
          title={isCompleted ? 'Manage Funds' : '+ Add Funds'}
          size="sm"
          variant={isCompleted ? 'secondary' : 'primary'}
          onPress={() => onContribute(goal)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 16,
    marginBottom: 12,
  },
  cardDone: {
    borderColor: 'rgba(61, 220, 151, 0.35)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    marginRight: 8,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 5,
    marginRight: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  catPill: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  catText: {
    color: colors.text,
    fontSize: 11,
  },
  priorityPill: {
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  donePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(61, 220, 151, 0.16)',
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  doneText: {
    color: colors.success,
    fontSize: 11,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    padding: 4,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  savedAmt: {
    fontSize: 18,
    fontWeight: '700',
  },
  track: {
    height: 8,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
  insightsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  bold: {
    color: colors.text,
    fontWeight: '700',
  },
  notes: {
    marginBottom: 10,
    fontStyle: 'italic',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    marginTop: 2,
  },
});
