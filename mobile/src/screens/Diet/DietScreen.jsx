import React, { useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../../components/layout/ScreenContainer';
import {
  Header,
  AppText,
  SegmentPills,
  AlertDialog,
  Loader,
  Button,
} from '../../components/common';
import DietMealCard from '../../components/diet/DietMealCard';
import DietMealModal from '../../components/diet/DietMealModal';
import DietGoalsModal from '../../components/diet/DietGoalsModal';
import useFetch from '../../hooks/useFetch';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
import {
  getDietPlans,
  getDietSummary,
  createDietPlan,
  updateDietPlan,
  toggleDietPlan,
  deleteDietPlan,
  copyWeeklyDietToDaily,
  updateDietGoals,
  updateDietWater,
} from '../../services/dietService';
import { getMasters, createMaster } from '../../services/masterService';
import { radius } from '../../theme';

const MODE_TABS = [
  { key: 'daily', label: 'Daily Log' },
  { key: 'weekly', label: 'Weekly Plan' },
];

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const JS_DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toIsoDate(val) {
  if (!val) return new Date().toISOString().slice(0, 10);
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const s = String(val);
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
  return new Date().toISOString().slice(0, 10);
}

function todayIso() {
  return toIsoDate(new Date());
}

function shiftDate(dateStr, deltaDays) {
  const parts = String(dateStr || '').split('-').map(Number);
  const d = parts.length === 3 && !parts.some(Number.isNaN)
    ? new Date(parts[0], parts[1] - 1, parts[2])
    : new Date();
  d.setDate(d.getDate() + deltaDays);
  return toIsoDate(d);
}

function formatReadableDate(dateStr) {
  const parts = String(dateStr || '').split('-').map(Number);
  const d = parts.length === 3 && !parts.some(Number.isNaN)
    ? new Date(parts[0], parts[1] - 1, parts[2])
    : new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr || '');
  const wd = JS_DAY_SHORT[d.getDay()] || '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mon = MONTHS_SHORT[d.getMonth()] || '';
  return `${wd}, ${dd} ${mon} ${d.getFullYear()}`;
}

function getDayShort(dateStr) {
  const parts = String(dateStr || '').split('-').map(Number);
  const d = parts.length === 3 && !parts.some(Number.isNaN)
    ? new Date(parts[0], parts[1] - 1, parts[2])
    : new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Mon';
  return JS_DAY_SHORT[d.getDay()] || 'Mon';
}

function MacroBar({ label, value, target, color, palette }) {
  const pct = target > 0 ? Math.min(100, Math.round((value / target) * 100)) : 0;
  return (
    <View style={styles.macroBarCol}>
      <View style={styles.macroBarTop}>
        <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11, fontWeight: '600' }}>
          {label}
        </AppText>
        <AppText variant="caption" style={{ color: palette.text, fontSize: 11, fontWeight: '700' }}>
          {Math.round(value)}/{target}g
        </AppText>
      </View>
      <View style={[styles.trackSmall, { backgroundColor: palette.surfaceAlt }]}>
        <View style={[styles.fillSmall, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export default function DietScreen({ navigation }) {
  const scrollRef = useScrollToTop();
  const { colors: palette } = useThemeMode();

  const [mode, setMode] = useState('daily');
  const [date, setDate] = useState(todayIso());
  const [selectedDay, setSelectedDay] = useState(getDayShort(todayIso()));

  const currentDayShort = getDayShort(date);

  const { data: meals, loading, reload: reloadMeals } = useFetch(
    () =>
      getDietPlans(
        mode === 'daily'
          ? { mode: 'daily', date }
          : { mode: 'weekly', dayOfWeek: selectedDay }
      ),
    [mode, date, selectedDay]
  );

  const { data: summary, reload: reloadSummary } = useFetch(
    () => getDietSummary({ date, dayOfWeek: currentDayShort }),
    [date, currentDayShort]
  );

  const { data: mealTypeMasters, reload: reloadMealTypes } = useFetch(
    () => getMasters({ group: 'diet_meal_type' }),
    []
  );

  const [mealModalVisible, setMealModalVisible] = useState(false);
  const [editingMeal, setEditingMeal] = useState(null);
  const [goalsModalVisible, setGoalsModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copying, setCopying] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const reloadAll = () => {
    reloadMeals();
    reloadSummary();
  };

  const safeSummary = summary && typeof summary === 'object' ? summary : {};
  const rawGoals = safeSummary.goals && typeof safeSummary.goals === 'object' ? safeSummary.goals : {};
  const goals = {
    goalType: rawGoals.goalType || 'Healthy Living',
    targetCalories: Number(rawGoals.targetCalories) || 2000,
    targetProtein: Number(rawGoals.targetProtein) || 80,
    targetCarbs: Number(rawGoals.targetCarbs) || 220,
    targetFats: Number(rawGoals.targetFats) || 60,
    targetWaterGlasses: Math.max(1, Number(rawGoals.targetWaterGlasses) || 8),
    currentWeight: Number(rawGoals.currentWeight) || 0,
    targetWeight: Number(rawGoals.targetWeight) || 0,
  };
  const rawConsumed = safeSummary.consumed && typeof safeSummary.consumed === 'object' ? safeSummary.consumed : {};
  const consumed = {
    calories: Number(rawConsumed.calories) || 0,
    protein: Number(rawConsumed.protein) || 0,
    carbs: Number(rawConsumed.carbs) || 0,
    fats: Number(rawConsumed.fats) || 0,
  };
  const calPct = goals.targetCalories > 0
    ? Math.min(100, Math.round((consumed.calories / goals.targetCalories) * 100))
    : 0;
  const calRemaining = Math.max(0, Math.round(goals.targetCalories - consumed.calories));
  const waterGlasses = Number(safeSummary.waterGlasses) || 0;
  const waterTarget = goals.targetWaterGlasses || 8;
  const mealList = Array.isArray(meals) ? meals : [];
  const safeMealTypes = Array.isArray(mealTypeMasters) ? mealTypeMasters : [];

  const weeklyTotals = useMemo(() => {
    return mealList.reduce(
      (acc, m) => ({
        calories: acc.calories + (Number(m.calories) || 0),
        protein: acc.protein + (Number(m.protein) || 0),
        carbs: acc.carbs + (Number(m.carbs) || 0),
        fats: acc.fats + (Number(m.fats) || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0 }
    );
  }, [mealList]);

  const openCreate = () => {
    setEditingMeal(null);
    setMealModalVisible(true);
  };

  const openEdit = (item) => {
    setEditingMeal(item);
    setMealModalVisible(true);
  };

  const handleSaveMeal = async (payload) => {
    setSaving(true);
    try {
      if (editingMeal) {
        await updateDietPlan(editingMeal._id, payload);
      } else {
        await createDietPlan(payload);
      }
      setMealModalVisible(false);
      reloadAll();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Save Failed',
        message: e.response?.data?.message || 'Could not save meal.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleMeal = async (item) => {
    try {
      await toggleDietPlan(item._id);
      reloadAll();
    } catch (_) {}
  };

  const handleDeleteMeal = (item) => {
    setAlertState({
      visible: true,
      type: 'danger',
      title: 'Delete Meal',
      message: `Remove "${item.title}"?`,
      cancelText: 'Cancel',
      confirmText: 'Delete',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        await deleteDietPlan(item._id);
        reloadAll();
      },
    });
  };

  const handleSaveGoals = async (payload) => {
    setSaving(true);
    try {
      await updateDietGoals(payload);
      setGoalsModalVisible(false);
      reloadSummary();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Update Failed',
        message: e.response?.data?.message || 'Could not update diet goals.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleWater = async (delta) => {
    try {
      await updateDietWater({ date, delta });
      reloadSummary();
    } catch (_) {}
  };

  const handleCopyWeekly = async (targetDay) => {
    setCopying(true);
    try {
      const targetDate = mode === 'daily' ? date : todayIso();
      const dayOfWeek = targetDay || (mode === 'daily' ? currentDayShort : selectedDay);
      const res = await copyWeeklyDietToDaily({ date: targetDate, dayOfWeek });
      setAlertState({
        visible: true,
        type: res.copiedCount > 0 ? 'success' : 'info',
        title: res.copiedCount > 0 ? 'Weekly Plan Loaded' : 'Nothing to Copy',
        message:
          res.copiedCount > 0
            ? `Added ${res.copiedCount} meal(s) from your ${dayOfWeek} plan to ${targetDate}.`
            : res.message || `All ${dayOfWeek} weekly meals are already added to ${targetDate}.`,
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      if (mode === 'weekly' && res.copiedCount > 0) {
        setDate(todayIso());
        setMode('daily');
      } else {
        reloadAll();
      }
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Copy Failed',
        message: e.response?.data?.message || 'Could not copy weekly plan.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setCopying(false);
    }
  };

  const handleAddMealType = async (name) => {
    await createMaster({ group: 'diet_meal_type', name, color: '#10B981' });
    reloadMealTypes();
  };

  return (
    <ScreenContainer>
      <Header
        title="Diet Plan"
        onLeft={navigation.canGoBack() ? () => navigation.goBack() : undefined}
        rightIcon="add-circle-outline"
        onRight={openCreate}
      />

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Daily / Weekly Switch */}
        <View style={{ marginBottom: 14 }}>
          <SegmentPills options={MODE_TABS} active={mode} onChange={setMode} />
        </View>

        {mode === 'daily' ? (
          <>
            {/* Date Stepper */}
            <View style={[styles.dateBar, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Pressable onPress={() => setDate(shiftDate(date, -1))} hitSlop={8} style={styles.dateBtn}>
                <Ionicons name="chevron-back" size={20} color={palette.text} />
              </Pressable>
              <Pressable onPress={() => setDate(todayIso())} style={styles.dateCenter}>
                <AppText style={[styles.dateText, { color: palette.text }]}>
                  {date === todayIso() ? `Today • ${formatReadableDate(date)}` : formatReadableDate(date)}
                </AppText>
              </Pressable>
              <Pressable onPress={() => setDate(shiftDate(date, 1))} hitSlop={8} style={styles.dateBtn}>
                <Ionicons name="chevron-forward" size={20} color={palette.text} />
              </Pressable>
            </View>

            {/* Daily Nutrition Summary Card */}
            <View style={[styles.summaryCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <View style={styles.summaryTop}>
                <View>
                  <AppText variant="caption" style={{ color: palette.textMuted, fontWeight: '600' }}>
                    {goals.goalType} • {summary?.completedMeals || 0}/{summary?.totalMeals || 0} meals done
                  </AppText>
                  <View style={styles.calRow}>
                    <AppText style={[styles.calBig, { color: palette.text }]}>
                      {Math.round(consumed.calories)}
                    </AppText>
                    <AppText variant="caption" style={{ color: palette.textMuted, marginLeft: 5 }}>
                      / {goals.targetCalories} kcal
                    </AppText>
                  </View>
                </View>

                <Pressable
                  onPress={() => setGoalsModalVisible(true)}
                  style={[styles.goalBtn, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
                >
                  <Ionicons name="options-outline" size={14} color={palette.primary} />
                  <AppText variant="caption" style={{ color: palette.primary, fontWeight: '700' }}>
                    Goals
                  </AppText>
                </Pressable>
              </View>

              <View style={[styles.calTrack, { backgroundColor: palette.surfaceAlt }]}>
                <View style={[styles.calFill, { width: `${calPct}%`, backgroundColor: palette.success }]} />
              </View>
              <AppText variant="caption" style={{ color: palette.textMuted, marginTop: 4, fontSize: 11 }}>
                {calRemaining} kcal remaining today ({calPct}%)
              </AppText>

              <View style={styles.macroBarsRow}>
                <MacroBar
                  label="Protein"
                  value={consumed.protein}
                  target={goals.targetProtein}
                  color={palette.accentTeal}
                  palette={palette}
                />
                <MacroBar
                  label="Carbs"
                  value={consumed.carbs}
                  target={goals.targetCarbs}
                  color={palette.primary}
                  palette={palette}
                />
                <MacroBar
                  label="Fats"
                  value={consumed.fats}
                  target={goals.targetFats}
                  color={palette.accentPurple}
                  palette={palette}
                />
              </View>
            </View>

            {/* Water Tracker Card */}
            <View style={[styles.waterCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <View style={styles.waterLeft}>
                <View style={[styles.waterIcon, { backgroundColor: `${palette.accentTeal}1A` }]}>
                  <Ionicons name="water" size={20} color={palette.accentTeal} />
                </View>
                <View>
                  <AppText style={[styles.waterTitle, { color: palette.text }]}>
                    Water Intake
                  </AppText>
                  <AppText variant="caption" style={{ color: palette.textMuted }}>
                    {waterGlasses} / {waterTarget} glasses
                  </AppText>
                </View>
              </View>
              <View style={styles.waterControls}>
                <Pressable
                  onPress={() => handleWater(-1)}
                  style={[styles.waterBtn, { backgroundColor: palette.surfaceAlt }]}
                >
                  <Ionicons name="remove" size={18} color={palette.text} />
                </Pressable>
                <Pressable
                  onPress={() => handleWater(1)}
                  style={[styles.waterBtn, { backgroundColor: palette.accentTeal }]}
                >
                  <Ionicons name="add" size={18} color="#FFFFFF" />
                </Pressable>
              </View>
            </View>

            {/* Load Weekly Template Shortcut */}
            {(summary?.todayTemplateCount || 0) > 0 ? (
              <Button
                title={`Load ${currentDayShort} Weekly Plan (${summary.todayTemplateCount} meals)`}
                variant="secondary"
                size="sm"
                icon="copy-outline"
                onPress={() => handleCopyWeekly(currentDayShort)}
                loading={copying}
                style={{ marginBottom: 14 }}
              />
            ) : null}
          </>
        ) : (
          <>
            {/* Weekly Day Selector */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dayStrip}
            >
              {WEEKDAYS.map((day) => {
                const active = selectedDay === day;
                const count = summary?.weeklyCounts?.[day] || 0;
                return (
                  <Pressable
                    key={day}
                    onPress={() => setSelectedDay(day)}
                    style={[
                      styles.weekDayCard,
                      {
                        backgroundColor: active ? palette.primary : palette.surface,
                        borderColor: active ? palette.primary : palette.border,
                      },
                    ]}
                  >
                    <AppText
                      style={{
                        fontSize: 13,
                        fontWeight: '700',
                        color: active ? '#FFFFFF' : palette.text,
                      }}
                    >
                      {day}
                    </AppText>
                    <AppText
                      variant="caption"
                      style={{
                        fontSize: 10.5,
                        color: active ? 'rgba(255,255,255,0.88)' : palette.textMuted,
                        marginTop: 2,
                      }}
                    >
                      {count} meal{count === 1 ? '' : 's'}
                    </AppText>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Weekly Day Totals */}
            <View style={[styles.weekTotalCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <View style={styles.weekTotalLeft}>
                <AppText style={[styles.weekTotalTitle, { color: palette.text }]}>
                  {selectedDay} Plan
                </AppText>
                <AppText variant="caption" style={{ color: palette.textMuted }}>
                  {Math.round(weeklyTotals.calories)} kcal • P {Math.round(weeklyTotals.protein)}g • C {Math.round(weeklyTotals.carbs)}g • F {Math.round(weeklyTotals.fats)}g
                </AppText>
              </View>
              {mealList.length > 0 ? (
                <Pressable
                  onPress={() => handleCopyWeekly(selectedDay)}
                  style={[styles.copyDayBtn, { backgroundColor: `${palette.success}1C` }]}
                >
                  <Ionicons name="copy-outline" size={14} color={palette.success} />
                  <AppText variant="caption" style={{ color: palette.success, fontWeight: '700' }}>
                    Copy Today
                  </AppText>
                </Pressable>
              ) : null}
            </View>
          </>
        )}

        {/* Meals List */}
        {loading && mealList.length === 0 ? (
          <Loader text="Loading meals..." />
        ) : mealList.length === 0 ? (
          <View style={[styles.emptyBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Ionicons name="nutrition-outline" size={44} color={palette.textMuted} />
            <AppText style={[styles.emptyTitle, { color: palette.text }]}>
              {mode === 'daily' ? 'No meals logged for this day' : `No meals planned for ${selectedDay}`}
            </AppText>
            <AppText variant="caption" style={[styles.emptySub, { color: palette.textMuted }]}>
              {mode === 'daily'
                ? 'Tap Add Meal or load your weekly diet plan to track calories and macros.'
                : `Create your recurring ${selectedDay} diet chart once and reuse it anytime.`}
            </AppText>
            <Button
              title={mode === 'daily' ? 'Add First Meal' : `Add ${selectedDay} Meal`}
              icon="add-outline"
              onPress={openCreate}
              style={{ marginTop: 14 }}
            />
          </View>
        ) : (
          <View>
            {mealList.map((item) => (
              <DietMealCard
                key={item._id}
                item={item}
                showToggle={mode === 'daily'}
                onToggle={handleToggleMeal}
                onEdit={openEdit}
                onDelete={handleDeleteMeal}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <DietMealModal
        visible={mealModalVisible}
        editing={editingMeal}
        defaultMode={mode}
        defaultDate={date}
        defaultDay={selectedDay}
        mealTypeMasters={safeMealTypes}
        onAddMealType={handleAddMealType}
        onSave={handleSaveMeal}
        onClose={() => setMealModalVisible(false)}
        onWarn={(title, message) =>
          setAlertState({
            visible: true,
            type: 'warning',
            title,
            message,
            confirmText: 'OK',
            onConfirm: () => setAlertState({ visible: false }),
          })
        }
        saving={saving}
      />

      <DietGoalsModal
        visible={goalsModalVisible}
        goals={goals}
        onSave={handleSaveGoals}
        onClose={() => setGoalsModalVisible(false)}
        saving={saving}
      />

      <AlertDialog {...alertState} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  dateBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: 10,
    paddingHorizontal: 10,
    marginBottom: 12,
  },
  dateBtn: {
    padding: 4,
  },
  dateCenter: {
    flex: 1,
    alignItems: 'center',
  },
  dateText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  summaryCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  calRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 2,
  },
  calBig: {
    fontSize: 26,
    fontWeight: '800',
  },
  goalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  calTrack: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  calFill: {
    height: '100%',
    borderRadius: 5,
  },
  macroBarsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  macroBarCol: {
    flex: 1,
  },
  macroBarTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  trackSmall: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fillSmall: {
    height: '100%',
    borderRadius: 3,
  },
  waterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  waterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  waterIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waterTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  waterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  waterBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayStrip: {
    gap: 8,
    paddingBottom: 12,
  },
  weekDayCard: {
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    minWidth: 64,
  },
  weekTotalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    gap: 8,
  },
  weekTotalLeft: {
    flex: 1,
  },
  weekTotalTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    marginBottom: 2,
  },
  copyDayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  emptyBox: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    marginTop: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
    textAlign: 'center',
  },
  emptySub: {
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
});
