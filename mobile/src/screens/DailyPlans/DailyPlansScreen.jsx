import React, { useState, useMemo } from 'react';
import { View, FlatList, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ScreenContainer from '../../components/layout/ScreenContainer';
import {
  Header,
  AppText,
  Input,
  DatePicker,
  SegmentPills,
  AlertDialog,
  Loader,
  FadeSlideIn,
  ScalePressable,
} from '../../components/common';
import PlanCard from '../../components/plans/PlanCard';
import PlanFormModal from '../../components/plans/PlanFormModal';
import useFetch from '../../hooks/useFetch';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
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
  const listRef = useScrollToTop();
  const { colors: palette } = useThemeMode();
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

  const today = new Date();
  const isTodaySelected = sameDay(selectedDate, today);

  const shiftWeek = (days) => {
    const next = new Date(selectedDate);
    next.setDate(selectedDate.getDate() + days);
    setSelectedDate(next);
  };

  const listHeader = (
    <View>
      <View style={[styles.calendarCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <View style={styles.calendarTop}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <DatePicker value={selectedDate} onChange={setSelectedDate} containerStyle={{ marginBottom: 0 }} />
          </View>
          {!isTodaySelected ? (
            <Pressable onPress={() => setSelectedDate(new Date())} style={styles.todayBtn}>
              <AppText variant="caption" style={[styles.todayText, { color: palette.primary }]}>Today</AppText>
            </Pressable>
          ) : null}
          <Pressable onPress={() => shiftWeek(-7)} style={[styles.weekArrow, { backgroundColor: palette.surfaceAlt }]}>
            <Ionicons name="chevron-back" size={18} color={palette.text} />
          </Pressable>
          <Pressable onPress={() => shiftWeek(7)} style={[styles.weekArrow, { backgroundColor: palette.surfaceAlt }]}>
            <Ionicons name="chevron-forward" size={18} color={palette.text} />
          </Pressable>
        </View>

        <View style={styles.weekRow}>
          {weekDays.map((d) => {
            const active = sameDay(d, selectedDate);
            const isToday = sameDay(d, today);

            return (
              <ScalePressable
                key={d.toISOString()}
                onPress={() => setSelectedDate(d)}
                scaleTo={0.92}
                style={styles.dayCol}
              >
                <AppText variant="caption" style={[styles.dayWeek, { color: active ? palette.primary : palette.textMuted }, active && styles.dayWeekActive]}>
                  {WEEKDAYS[d.getDay()]}
                </AppText>
                {active ? (
                  <LinearGradient colors={palette.fabGradient} style={styles.dayCircleActive}>
                    <AppText style={styles.dayNumActive}>{d.getDate()}</AppText>
                  </LinearGradient>
                ) : (
                  <View style={[styles.dayCircle, isToday && { borderWidth: 1, borderColor: palette.primary }]}>
                    <AppText style={[styles.dayNum, { color: isToday ? palette.primary : palette.text }]}>
                      {d.getDate()}
                    </AppText>
                  </View>
                )}
                <View style={[styles.todayDot, { backgroundColor: palette.primary }, isToday && { opacity: 1 }]} />
              </ScalePressable>
            );
          })}
        </View>
      </View>

      <View style={[styles.progressCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <View style={styles.progressTop}>
          <View>
            <AppText variant="caption" style={[styles.statLabel, { color: palette.textMuted }]}>Daily Progress</AppText>
            <AppText variant="h2">
              {stats.completed} of {stats.total} Completed
            </AppText>
          </View>
          <View style={styles.pctBadge}>
            <AppText style={[styles.pctText, { color: palette.accentPurple }]}>{stats.completionPercent}%</AppText>
          </View>
        </View>

        <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
          <View style={[styles.fill, { width: `${Math.max(stats.completionPercent, 2)}%`, backgroundColor: palette.accentPurple }]} />
        </View>

        <View style={styles.statRow}>
          <AppText variant="caption">
            Pending: <AppText variant="caption" style={{ color: palette.text, fontWeight: '700' }}>{stats.pending}</AppText>
          </AppText>
          <AppText variant="caption">
            High Priority: <AppText variant="caption" style={{ color: palette.danger, fontWeight: '700' }}>{stats.highPriorityPending}</AppText>
          </AppText>
          <AppText variant="caption">
            Budget: <AppText variant="caption" style={{ color: palette.primary, fontWeight: '700' }}>{formatCurrencyExact(stats.plannedBudget)}</AppText>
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

      <View style={{ paddingHorizontal: 16 }}>
        {listHeader}
      </View>

      <FlatList
        ref={listRef}
        data={plans.data || []}
        keyExtractor={(item) => item._id}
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
  calendarCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 14,
  },
  calendarTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  todayBtn: {
    backgroundColor: 'rgba(242, 185, 59, 0.16)',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  todayText: {
    color: colors.primary,
    fontWeight: '700',
  },
  weekArrow: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayCol: {
    flex: 1,
    alignItems: 'center',
  },
  dayWeek: {
    fontSize: 11,
    color: colors.textMuted,
    marginBottom: 6,
    fontWeight: '600',
  },
  dayWeekActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleToday: {
    borderWidth: 1,
    borderColor: colors.primary,
  },
  dayCircleActive: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNum: {
    fontSize: 14,
    fontWeight: '600',
  },
  dayNumActive: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  todayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
    marginTop: 4,
    opacity: 0,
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
