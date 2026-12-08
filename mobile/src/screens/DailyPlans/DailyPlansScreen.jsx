import React, { useState, useMemo } from 'react';
import { View, FlatList, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../../components/layout/ScreenContainer';
import {
  Header,
  AppText,
  Input,
  Button,
  DatePicker,
  SegmentPills,
  AlertDialog,
  Loader,
  FadeSlideIn,
} from '../../components/common';
import PlanCard from '../../components/plans/PlanCard';
import PlanFormModal from '../../components/plans/PlanFormModal';
import useFetch from '../../hooks/useFetch';
import {
  getDailyPlans,
  getDailyPlanSummary,
  createDailyPlan,
  updateDailyPlan,
  toggleDailyPlan,
  togglePlanSubtask,
  deleteDailyPlan,
} from '../../services/dailyPlanService';
import { formatCurrencyExact } from '../../utils/format';
import { colors, radius } from '../../theme';

const STATUS_TABS = [
  { key: 'All', label: 'All' },
  { key: 'Pending', label: 'Pending' },
  { key: 'Completed', label: 'Done' },
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export default function DailyPlansScreen({ navigation }) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const dateIso = selectedDate.toISOString();
  const plans = useFetch(
    () => getDailyPlans({ date: dateIso, status: statusFilter, search }),
    [dateIso, statusFilter, search]
  );
  const summary = useFetch(() => getDailyPlanSummary({ date: dateIso }), [dateIso]);

  const [formVisible, setFormVisible] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [saving, setSaving] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const weekDays = useMemo(() => {
    const arr = [];
    for (let offset = -3; offset <= 3; offset += 1) {
      const d = new Date(selectedDate);
      d.setDate(selectedDate.getDate() + offset);
      arr.push(d);
    }
    return arr;
  }, [selectedDate]);

  const refreshAll = () => {
    plans.reload();
    summary.reload();
  };

  const openCreate = () => {
    setEditingPlan(null);
    setFormVisible(true);
  };

  const openEdit = (plan) => {
    setEditingPlan(plan);
    setFormVisible(true);
  };

  const handleSave = async (payload) => {
    if (!payload.title) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Title Required',
        message: 'Please enter a title for your daily plan.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }

    setSaving(true);
    try {
      if (editingPlan) {
        await updateDailyPlan(editingPlan._id, payload);
      } else {
        await createDailyPlan(payload);
      }
      setFormVisible(false);
      refreshAll();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Save Failed',
        message: e.response?.data?.message || 'Could not save daily plan.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (plan) => {
    await toggleDailyPlan(plan._id);
    refreshAll();
  };

  const handleToggleSubtask = async (planId, subId) => {
    await togglePlanSubtask(planId, subId);
    refreshAll();
  };

  const handleDelete = (plan) => {
    setAlertState({
      visible: true,
      type: 'danger',
      title: 'Delete Daily Plan',
      message: `Are you sure you want to delete "${plan.title}"?`,
      cancelText: 'Cancel',
      confirmText: 'Delete',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        await deleteDailyPlan(plan._id);
        refreshAll();
      },
    });
  };

  const stats = summary.data || {
    total: 0,
    completed: 0,
    pending: 0,
    completionPercent: 0,
    plannedBudget: 0,
    highPriorityPending: 0,
  };

  const listHeader = (
    <View>
      <View style={styles.topActions}>
        <View style={{ flex: 1 }}>
          <DatePicker value={selectedDate} onChange={setSelectedDate} containerStyle={{ marginBottom: 0 }} />
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.weekStrip}>
        {weekDays.map((d) => {
          const active = sameDay(d, selectedDate);
          return (
            <Pressable
              key={d.toISOString()}
              onPress={() => setSelectedDate(d)}
              style={[styles.dayPill, active && styles.dayPillActive]}
            >
              <AppText variant="caption" style={[styles.dayWeek, active && styles.dayTextActive]}>
                {WEEKDAYS[d.getDay()]}
              </AppText>
              <AppText style={[styles.dayNum, active && styles.dayTextActive]}>
                {d.getDate()}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.progressCard}>
        <View style={styles.progressTop}>
          <View>
            <AppText variant="caption" style={styles.statLabel}>Daily Progress</AppText>
            <AppText variant="h2">
              {stats.completed} of {stats.total} Completed
            </AppText>
          </View>
          <View style={styles.pctBadge}>
            <AppText style={styles.pctText}>{stats.completionPercent}%</AppText>
          </View>
        </View>

        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.max(stats.completionPercent, 2)}%` }]} />
        </View>

        <View style={styles.statRow}>
          <AppText variant="caption">
            Pending: <AppText variant="caption" style={styles.bold}>{stats.pending}</AppText>
          </AppText>
          <AppText variant="caption">
            High Priority: <AppText variant="caption" style={{ color: colors.danger, fontWeight: '700' }}>{stats.highPriorityPending}</AppText>
          </AppText>
          <AppText variant="caption">
            Budget: <AppText variant="caption" style={{ color: colors.primary, fontWeight: '700' }}>{formatCurrencyExact(stats.plannedBudget)}</AppText>
          </AppText>
        </View>
      </View>

      <Input
        value={search}
        onChangeText={setSearch}
        placeholder="Search today's plans..."
        leftIcon="search-outline"
        rightIcon={search ? 'close-circle' : undefined}
        onRightPress={() => setSearch('')}
      />

      <View style={{ marginBottom: 14 }}>
        <SegmentPills options={STATUS_TABS} active={statusFilter} onChange={setStatusFilter} />
      </View>
    </View>
  );

  return (
    <ScreenContainer>
      <Header
        title="Daily Plans"
        onLeft={navigation.canGoBack() ? () => navigation.goBack() : undefined}
        rightIcon="add-circle-outline"
        onRight={openCreate}
      />

      <FlatList
        data={plans.data || []}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={listHeader}
        refreshing={plans.loading}
        onRefresh={refreshAll}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          plans.loading ? (
            <Loader text="Loading daily plans..." />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="checkbox-outline" size={42} color={colors.textMuted} />
              <AppText style={styles.emptyTitle}>No plans for this day</AppText>
              <AppText variant="caption">Tap Add Plan above to schedule your tasks</AppText>
            </View>
          )
        }
        renderItem={({ item, index }) => (
          <FadeSlideIn delay={Math.min(index, 8) * 40}>
            <PlanCard
              plan={item}
              onToggle={handleToggle}
              onToggleSubtask={handleToggleSubtask}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          </FadeSlideIn>
        )}
      />

      <PlanFormModal
        visible={formVisible}
        plan={editingPlan}
        defaultDate={selectedDate}
        onClose={() => setFormVisible(false)}
        onSubmit={handleSave}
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
  topActions: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  weekStrip: {
    marginBottom: 14,
  },
  dayPill: {
    width: 48,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    marginRight: 8,
  },
  dayPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayWeek: {
    fontSize: 11,
    marginBottom: 2,
  },
  dayNum: {
    fontSize: 16,
    fontWeight: '700',
  },
  dayTextActive: {
    color: colors.bg,
    fontWeight: '700',
  },
  progressCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 16,
    marginBottom: 14,
  },
  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statLabel: {
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: 2,
  },
  pctBadge: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pctText: {
    color: colors.accentPurple,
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
    backgroundColor: colors.accentPurple,
    borderRadius: 4,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  bold: {
    color: colors.text,
    fontWeight: '700',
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
