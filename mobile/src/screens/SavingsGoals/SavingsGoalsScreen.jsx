import React, { useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../../components/layout/ScreenContainer';
import {
  Header,
  AppText,
  Button,
  SegmentPills,
  AlertDialog,
  Loader,
  FadeSlideIn,
} from '../../components/common';
import GoalCard from '../../components/goals/GoalCard';
import GoalFormModal from '../../components/goals/GoalFormModal';
import ContributeModal from '../../components/goals/ContributeModal';
import useFetch from '../../hooks/useFetch';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
import {
  getSavingsGoals,
  getSavingsGoalSummary,
  createSavingsGoal,
  updateSavingsGoal,
  contributeToGoal,
  deleteSavingsGoal,
} from '../../services/savingsGoalService';
import { formatCurrencyExact } from '../../utils/format';
import { colors, radius } from '../../theme';

const STATUS_TABS = [
  { key: 'All', label: 'All' },
  { key: 'Active', label: 'Active' },
  { key: 'Completed', label: 'Completed' },
];

export default function SavingsGoalsScreen({ navigation }) {
  const listRef = useScrollToTop();
  const { colors: palette } = useThemeMode();
  const [statusFilter, setStatusFilter] = useState('All');
  const goals = useFetch(() => getSavingsGoals({ status: statusFilter }), [statusFilter]);
  const summary = useFetch(getSavingsGoalSummary);

  const [formVisible, setFormVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [contributeGoal, setContributeGoal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const refreshAll = () => {
    goals.reload();
    summary.reload();
  };

  const openCreate = () => {
    setEditingGoal(null);
    setFormVisible(true);
  };

  const openEdit = (goal) => {
    setEditingGoal(goal);
    setFormVisible(true);
  };

  const handleSaveGoal = async (payload) => {
    if (!payload.title) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Title Required',
        message: 'Please enter a title for your savings goal.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }
    if (!payload.targetAmount || payload.targetAmount <= 0) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Target Amount Required',
        message: 'Please enter a target amount greater than 0.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }

    setSaving(true);
    try {
      if (editingGoal) {
        await updateSavingsGoal(editingGoal._id, payload);
      } else {
        await createSavingsGoal(payload);
      }
      setFormVisible(false);
      refreshAll();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Save Failed',
        message: e.response?.data?.message || 'Could not save goal.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleContribute = async ({ amount, note }) => {
    if (!amount || Number.isNaN(amount)) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Valid Amount Required',
        message: 'Please enter an amount greater than 0.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }

    setSaving(true);
    try {
      await contributeToGoal(contributeGoal._id, { amount, note });
      setContributeGoal(null);
      refreshAll();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Update Failed',
        message: e.response?.data?.message || 'Could not update goal funds.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (goal) => {
    setAlertState({
      visible: true,
      type: 'danger',
      title: 'Delete Savings Goal',
      message: `Are you sure you want to delete "${goal.title}"?`,
      cancelText: 'Cancel',
      confirmText: 'Delete',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        await deleteSavingsGoal(goal._id);
        refreshAll();
      },
    });
  };

  const stats = summary.data || {
    totalSaved: 0,
    totalTarget: 0,
    overallPercent: 0,
    activeCount: 0,
    completedCount: 0,
  };

  const listHeader = (
    <View>
      <View style={[styles.summaryCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <View style={styles.summaryTop}>
          <View>
            <AppText variant="caption" style={[styles.statLabel, { color: palette.textMuted }]}>Total Saved Across Goals</AppText>
            <AppText variant="h1" style={[styles.totalSaved, { color: palette.primary }]}>
              {formatCurrencyExact(stats.totalSaved)}
            </AppText>
          </View>
          <View style={styles.pctBadge}>
            <AppText style={[styles.pctText, { color: palette.primary }]}>{stats.overallPercent}%</AppText>
          </View>
        </View>

        <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
          <View style={[styles.fill, { width: `${Math.max(stats.overallPercent, 2)}%`, backgroundColor: palette.primary }]} />
        </View>

        <View style={styles.summaryFooter}>
          <AppText variant="caption">Target: {formatCurrencyExact(stats.totalTarget)}</AppText>
          <AppText variant="caption">
            {stats.activeCount} Active • {stats.completedCount} Completed
          </AppText>
        </View>
      </View>

      <View style={{ marginBottom: 14 }}>
        <SegmentPills options={STATUS_TABS} active={statusFilter} onChange={setStatusFilter} />
      </View>
    </View>
  );

  return (
    <ScreenContainer>
      <Header
        title="Savings Goals"
        onLeft={() => navigation.goBack()}
        rightIcon="add-circle-outline"
        onRight={openCreate}
      />

      <View style={{ paddingHorizontal: 16 }}>
        {listHeader}
      </View>

      <FlatList
        ref={listRef}
        data={goals.data || []}
        keyExtractor={(item) => item._id}
        refreshing={goals.loading}
        onRefresh={refreshAll}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          goals.loading ? (
            <Loader text="Loading savings goals..." />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="disc-outline" size={42} color={colors.textMuted} />
              <AppText style={styles.emptyTitle}>No savings goals yet</AppText>
              <AppText variant="caption">Set a target and start tracking your milestones</AppText>
            </View>
          )
        }
        renderItem={({ item, index }) => (
          <FadeSlideIn delay={Math.min(index, 8) * 40}>
            <GoalCard
              goal={item}
              onContribute={setContributeGoal}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          </FadeSlideIn>
        )}
      />

      <GoalFormModal
        visible={formVisible}
        goal={editingGoal}
        onClose={() => setFormVisible(false)}
        onSubmit={handleSaveGoal}
        saving={saving}
      />

      <ContributeModal
        visible={Boolean(contributeGoal)}
        goal={contributeGoal}
        onClose={() => setContributeGoal(null)}
        onSubmit={handleContribute}
        saving={saving}
      />

      <AlertDialog {...alertState} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 16,
    marginBottom: 14,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statLabel: {
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: 4,
  },
  totalSaved: {
    color: colors.primary,
    fontSize: 26,
  },
  pctBadge: {
    backgroundColor: 'rgba(242, 185, 59, 0.16)',
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pctText: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 15,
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
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  summaryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
});
