import React, { useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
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
  const { colors: palette, isDark } = useThemeMode();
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
        message: 'Please enter a title for your goal.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }
    if (payload.goalType !== 'milestone' && (!payload.targetAmount || payload.targetAmount <= 0)) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Target Required',
        message: payload.goalType === 'savings' ? 'Please enter a target amount greater than 0.' : 'Please enter a target value greater than 0.',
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

  const handleContribute = async (payload) => {
    const isDirect = payload.setProgress !== undefined;
    if (!isDirect && (!payload.amount || Number.isNaN(payload.amount))) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Valid Value Required',
        message: 'Please enter a valid progress value.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }

    setSaving(true);
    try {
      await contributeToGoal(contributeGoal._id, payload);
      setContributeGoal(null);
      refreshAll();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Update Failed',
        message: e.response?.data?.message || 'Could not update goal progress.',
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
      title: 'Delete Goal',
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
    totalCount: 0,
    activeCount: 0,
    completedCount: 0,
  };

  const listHeader = (
    <View>
      <LinearGradient
        colors={isDark ? ['#2C2314', '#171C30'] : ['#FFFBEB', '#FFFFFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.summaryCard,
          { borderColor: isDark ? 'rgba(242, 185, 59, 0.28)' : 'rgba(217, 155, 6, 0.2)' },
        ]}
      >
        <View style={styles.summaryTop}>
          <View style={styles.heroTitleRow}>
            <View style={[styles.heroIconPill, { backgroundColor: `${palette.primary}1E` }]}>
              <Ionicons name="flag-outline" size={16} color={palette.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" style={[styles.statLabel, { color: palette.textMuted }]}>
                OVERALL GOALS PROGRESS
              </AppText>
              <AppText style={[styles.totalSaved, { color: palette.text }]} numberOfLines={1}>
                {stats.totalCount ?? (stats.activeCount + stats.completedCount)} Goals
              </AppText>
            </View>
          </View>
          <View style={[styles.pctBadge, { backgroundColor: `${palette.primary}1A` }]}>
            <AppText style={[styles.pctText, { color: palette.primary }]}>{stats.overallPercent}%</AppText>
          </View>
        </View>

        <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
          <View style={[styles.fill, { width: `${Math.max(stats.overallPercent, 2)}%`, backgroundColor: palette.primary }]} />
        </View>

        <View
          style={[
            styles.heroDivider,
            { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' },
          ]}
        />

        <View style={styles.heroStatsRow}>
          <View style={styles.heroStatCell}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>ACTIVE</AppText>
            <AppText style={[styles.heroStatNum, { color: palette.accentTeal }]}>{stats.activeCount}</AppText>
          </View>
          <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
          <View style={styles.heroStatCell}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>DONE</AppText>
            <AppText style={[styles.heroStatNum, { color: palette.success }]}>{stats.completedCount}</AppText>
          </View>
          <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
          <View style={[styles.heroStatCell, { flex: 1.4 }]}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>SAVED (₹)</AppText>
            <AppText style={[styles.heroStatNum, { color: palette.primary, fontSize: 12.5 }]} numberOfLines={1}>
              {formatCurrencyExact(stats.totalSaved)}
            </AppText>
          </View>
        </View>
      </LinearGradient>

      <View style={{ marginBottom: 14 }}>
        <SegmentPills options={STATUS_TABS} active={statusFilter} onChange={setStatusFilter} />
      </View>
    </View>
  );

  return (
    <ScreenContainer>
      <Header
        title="Goals"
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
            <Loader text="Loading goals..." />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="flag-outline" size={42} color={palette.textMuted} />
              <AppText style={[styles.emptyTitle, { color: palette.text }]}>No goals yet</AppText>
              <AppText variant="caption">Track money, fitness, reading, career, or any personal goal</AppText>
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
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingVertical: 16,
    marginBottom: 12,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 9,
  },
  heroTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  heroIconPill: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  totalSaved: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 1,
  },
  pctBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  pctText: {
    fontWeight: '800',
    fontSize: 12,
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  heroDivider: {
    height: 1,
    marginVertical: 10,
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroStatCell: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  heroSep: {
    width: 1,
    height: 24,
  },
  heroStatNum: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 1,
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
