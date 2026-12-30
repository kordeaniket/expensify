import React, { useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  Modal,
  Pressable,
  KeyboardAvoidingView,
  RefreshControl,
  Dimensions,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../../components/layout/ScreenContainer';
import {
  Header,
  AppText,
  Input,
  Button,
  AlertDialog,
  Loader,
} from '../../components/common';
import useFetch from '../../hooks/useFetch';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
import {
  getYearlyHistory,
  saveYearlySummary,
  updateYearlySummary,
  deleteYearlySummary,
} from '../../services/yearlySummaryService';
import { formatCurrency } from '../../utils/format';
import { radius } from '../../theme';

const CHART_WIDTH = Dimensions.get('window').width - 64;
const CURRENT_YEAR = new Date().getFullYear();
const QUICK_YEARS = [
  CURRENT_YEAR - 1,
  CURRENT_YEAR - 2,
  CURRENT_YEAR - 3,
  CURRENT_YEAR - 4,
  CURRENT_YEAR - 5,
  CURRENT_YEAR - 6,
];

function YearlyChart({ data = [], palette }) {
  const ordered = useMemo(
    () => [...data].sort((a, b) => a.year - b.year).slice(-8),
    [data]
  );

  if (!ordered.length) return null;

  const height = 148;
  const chartH = height - 28;
  const maxVal = Math.max(
    ...ordered.reduce((acc, d) => {
      acc.push(Number(d.totalIncome) || 0, Number(d.totalExpense) || 0);
      return acc;
    }, []),
    1
  );
  const groupW = CHART_WIDTH / ordered.length;
  const barW = Math.min(18, Math.max(6, (groupW - 14) / 2));

  return (
    <View style={[styles.chartCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <View style={styles.chartHeader}>
        <AppText style={[styles.chartTitle, { color: palette.text }]}>Year-Wise Comparison</AppText>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: palette.success }]} />
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10.5 }}>Income</AppText>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: palette.danger }]} />
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10.5 }}>Expense</AppText>
          </View>
        </View>
      </View>

      <Svg width={CHART_WIDTH} height={height}>
        {ordered.map((d, idx) => {
          const x0 = idx * groupW + (groupW - barW * 2 - 4) / 2;
          const incH = Math.max(3, ((Number(d.totalIncome) || 0) / maxVal) * (chartH - 10));
          const expH = Math.max(3, ((Number(d.totalExpense) || 0) / maxVal) * (chartH - 10));
          return (
            <React.Fragment key={d.year}>
              <Rect x={x0} y={chartH - incH} width={barW} height={incH} rx={4} fill={palette.success} />
              <Rect x={x0 + barW + 4} y={chartH - expH} width={barW} height={expH} rx={4} fill={palette.danger} />
              <SvgText
                x={x0 + barW + 2}
                y={height - 8}
                fontSize="10.5"
                fontWeight="600"
                fill={palette.textMuted}
                textAnchor="middle"
              >
                {String(d.year)}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}

export default function YearlyHistoryScreen({ navigation }) {
  const scrollRef = useScrollToTop();
  const { colors: palette, isDark } = useThemeMode();
  const { data, loading, reload } = useFetch(getYearlyHistory, []);

  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [year, setYear] = useState(String(CURRENT_YEAR - 1));
  const [totalIncome, setTotalIncome] = useState('');
  const [totalExpense, setTotalExpense] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const safeData = data && typeof data === 'object' ? data : {};
  const records = Array.isArray(safeData.records) ? safeData.records : [];
  const liveByYear = Array.isArray(safeData.liveByYear) ? safeData.liveByYear : [];
  const totals = safeData.totals && typeof safeData.totals === 'object'
    ? safeData.totals
    : { yearsCount: 0, totalIncome: 0, totalExpense: 0, netSavings: 0, savingsRate: 0 };

  const previewIncome = Number(totalIncome) || 0;
  const previewExpense = Number(totalExpense) || 0;
  const previewSaved = previewIncome - previewExpense;
  const previewRate = previewIncome > 0 ? ((previewSaved / previewIncome) * 100).toFixed(1) : '0.0';

  const openCreate = (presetYear) => {
    setEditing(null);
    setYear(String(presetYear || CURRENT_YEAR - 1));
    setTotalIncome('');
    setTotalExpense('');
    setNotes('');
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setYear(String(item.year));
    setTotalIncome(String(item.totalIncome ?? ''));
    setTotalExpense(String(item.totalExpense ?? ''));
    setNotes(item.notes || '');
    setModalVisible(true);
  };

  const handleSave = async () => {
    const parsedYear = Math.round(Number(year));
    if (!parsedYear || parsedYear < 1990 || parsedYear > 2100) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Invalid Year',
        message: 'Please enter a valid year between 1990 and 2100.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        year: parsedYear,
        totalIncome: Math.max(0, Number(totalIncome) || 0),
        totalExpense: Math.max(0, Number(totalExpense) || 0),
        notes: notes.trim(),
      };
      if (editing) {
        await updateYearlySummary(editing._id, payload);
      } else {
        await saveYearlySummary(payload);
      }
      setModalVisible(false);
      reload();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Save Failed',
        message: e.response?.data?.message || 'Could not save yearly record.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item) => {
    setAlertState({
      visible: true,
      type: 'danger',
      title: 'Delete Yearly Record',
      message: `Delete saved summary for year ${item.year}?`,
      cancelText: 'Cancel',
      confirmText: 'Delete',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        try {
          await deleteYearlySummary(item._id);
          reload();
        } catch (e) {
          setAlertState({
            visible: true,
            type: 'danger',
            title: 'Delete Failed',
            message: e.response?.data?.message || 'Could not delete record.',
            confirmText: 'OK',
            onConfirm: () => setAlertState({ visible: false }),
          });
        }
      },
    });
  };

  return (
    <ScreenContainer>
      <Header
        title="Year-Wise History"
        onLeft={navigation.canGoBack() ? () => navigation.goBack() : undefined}
        rightIcon="add-circle-outline"
        onRight={() => openCreate()}
      />

      <View style={{ paddingHorizontal: 16 }}>
        {/* Summary Hero Card */}
        <LinearGradient
          colors={isDark ? ['#1D2240', '#161A30'] : ['#EEF2FF', '#FFFFFF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.heroCard, { borderColor: palette.border }]}
        >
          <View style={styles.heroTop}>
            <View>
              <AppText variant="caption" style={{ color: palette.primary, fontWeight: '700', letterSpacing: 0.7 }}>
                PREVIOUS HISTORY NET SAVINGS
              </AppText>
              <AppText
                variant="h1"
                style={[styles.heroValue, { color: totals.netSavings >= 0 ? palette.success : palette.danger }]}
              >
                {totals.netSavings >= 0 ? '+' : ''}
                {formatCurrency(totals.netSavings)}
              </AppText>
            </View>
            <View style={[styles.rateBadge, { backgroundColor: `${palette.accentTeal}1E` }]}>
              <AppText variant="caption" style={{ color: palette.accentTeal, fontWeight: '800', fontSize: 11 }}>
                {totals.savingsRate}% Saved
              </AppText>
            </View>
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' },
            ]}
          />

          <View style={styles.heroRow}>
            <View style={styles.heroCol}>
              <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }}>Total Income</AppText>
              <AppText style={[styles.heroSubVal, { color: palette.success }]} numberOfLines={1}>
                {formatCurrency(totals.totalIncome)}
              </AppText>
            </View>
            <View style={styles.heroCol}>
              <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }}>Total Expense</AppText>
              <AppText style={[styles.heroSubVal, { color: palette.danger }]} numberOfLines={1}>
                {formatCurrency(totals.totalExpense)}
              </AppText>
            </View>
            <View style={[styles.heroCol, { alignItems: 'flex-end' }]}>
              <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }}>Years Logged</AppText>
              <AppText style={[styles.heroSubVal, { color: palette.text }]}>
                {totals.yearsCount}
              </AppText>
            </View>
          </View>
        </LinearGradient>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={palette.primary} />}
      >

        {/* Chart */}
        {records.length > 0 ? <YearlyChart data={records} palette={palette} /> : null}

        {/* Saved Manual History */}
        <View style={styles.sectionHeader}>
          <AppText style={[styles.sectionTitle, { color: palette.text }]}>Saved Yearly Records</AppText>
          <AppText variant="caption" style={{ color: palette.textMuted }}>
            {records.length} year{records.length === 1 ? '' : 's'}
          </AppText>
        </View>

        {loading && !data ? (
          <Loader text="Loading history..." />
        ) : records.length === 0 ? (
          <View style={[styles.emptyBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Ionicons name="calendar-outline" size={42} color={palette.textMuted} />
            <AppText style={[styles.emptyTitle, { color: palette.text }]}>No previous years added yet</AppText>
            <AppText variant="caption" style={[styles.emptySub, { color: palette.textMuted }]}>
              Add direct yearly totals like 2025 → ₹8,00,000 income and ₹5,00,000 expense to track your history.
            </AppText>
            <Button
              title="Add Year Summary"
              icon="add-outline"
              onPress={() => openCreate(CURRENT_YEAR - 1)}
              style={{ marginTop: 14 }}
            />
          </View>
        ) : (
          records.map((item) => {
            const positive = item.netSavings >= 0;
            const saveColor = positive ? palette.success : palette.danger;
            return (
              <View
                key={item._id}
                style={[styles.yearCard, { backgroundColor: palette.surface, borderColor: palette.border }]}
              >
                <View style={[styles.yearAccent, { backgroundColor: saveColor }]} />
                <View style={styles.yearBody}>
                  <View style={styles.yearTop}>
                    <View style={styles.yearTitleRow}>
                      <View style={[styles.yearBadge, { backgroundColor: `${palette.primary}1C` }]}>
                        <AppText style={[styles.yearBadgeText, { color: palette.primary }]}>
                          {item.year}
                        </AppText>
                      </View>
                      <View style={[styles.savePill, { backgroundColor: `${saveColor}18` }]}>
                        <AppText variant="caption" style={{ color: saveColor, fontWeight: '800', fontSize: 10.5 }}>
                          {item.savingsRate}% Saved
                        </AppText>
                      </View>
                    </View>
                    <View style={styles.actions}>
                      <Pressable onPress={() => openEdit(item)} hitSlop={6} style={styles.actionBtn}>
                        <Ionicons name="create-outline" size={17} color={palette.textMuted} />
                      </Pressable>
                      <Pressable onPress={() => handleDelete(item)} hitSlop={6} style={styles.actionBtn}>
                        <Ionicons name="trash-outline" size={17} color={palette.danger} />
                      </Pressable>
                    </View>
                  </View>

                  <View style={[styles.statsGrid, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
                    <View style={styles.statCell}>
                      <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>INCOME</AppText>
                      <AppText style={[styles.statVal, { color: palette.success }]} numberOfLines={1}>
                        {formatCurrency(item.totalIncome)}
                      </AppText>
                    </View>
                    <View style={styles.statCell}>
                      <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>EXPENSE</AppText>
                      <AppText style={[styles.statVal, { color: palette.danger }]} numberOfLines={1}>
                        {formatCurrency(item.totalExpense)}
                      </AppText>
                    </View>
                    <View style={styles.statCell}>
                      <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>SAVED</AppText>
                      <AppText style={[styles.statVal, { color: saveColor }]} numberOfLines={1}>
                        {positive ? '+' : ''}
                        {formatCurrency(item.netSavings)}
                      </AppText>
                    </View>
                  </View>

                  {item.notes ? (
                    <AppText variant="caption" style={[styles.notes, { color: palette.textMuted }]} numberOfLines={2}>
                      {item.notes}
                    </AppText>
                  ) : null}
                </View>
              </View>
            );
          })
        )}

        {/* Auto-calculated from Live Transactions */}
        {liveByYear.length > 0 ? (
          <View style={{ marginTop: 12 }}>
            <View style={styles.sectionHeader}>
              <AppText style={[styles.sectionTitle, { color: palette.text }]}>Live App Entries by Year</AppText>
              <AppText variant="caption" style={{ color: palette.accentTeal, fontWeight: '600' }}>
                Auto-calculated
              </AppText>
            </View>
            {liveByYear.map((row) => (
              <View
                key={`live-${row.year}`}
                style={[styles.liveRow, { backgroundColor: palette.surface, borderColor: palette.border }]}
              >
                <View style={styles.liveLeft}>
                  <AppText style={[styles.liveYear, { color: palette.text }]}>{row.year}</AppText>
                  <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }}>
                    {row.txnCount} txn{row.txnCount === 1 ? '' : 's'}
                  </AppText>
                </View>
                <View style={styles.liveRight}>
                  <AppText variant="caption" style={{ color: palette.success, fontWeight: '700' }}>
                    +{formatCurrency(row.totalIncome)}
                  </AppText>
                  <AppText variant="caption" style={{ color: palette.danger, fontWeight: '700' }}>
                    -{formatCurrency(row.totalExpense)}
                  </AppText>
                </View>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      {/* Add / Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
          <View style={[styles.sheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
            <View style={styles.modalHeader}>
              <AppText variant="h2">{editing ? `Edit ${editing.year} Summary` : 'Add Yearly Summary'}</AppText>
              <Pressable onPress={() => setModalVisible(false)} hitSlop={8}>
                <Ionicons name="close" size={24} color={palette.textMuted} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {!editing ? (
                <>
                  <AppText variant="caption" style={{ color: palette.textMuted, fontWeight: '600', marginBottom: 6 }}>
                    Quick Select Year
                  </AppText>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickYears}>
                    {QUICK_YEARS.map((y) => {
                      const active = String(y) === String(year);
                      return (
                        <Pressable
                          key={y}
                          onPress={() => setYear(String(y))}
                          style={[
                            styles.yearChip,
                            {
                              backgroundColor: active ? palette.primary : palette.surface,
                              borderColor: active ? palette.primary : palette.border,
                            },
                          ]}
                        >
                          <AppText
                            variant="caption"
                            style={{ color: active ? '#FFFFFF' : palette.text, fontWeight: '700' }}
                          >
                            {y}
                          </AppText>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </>
              ) : null}

              <Input
                label="Year"
                value={year}
                onChangeText={setYear}
                keyboardType="number-pad"
                placeholder="e.g. 2025"
                maxLength={4}
              />
              <Input
                label="Total Income (INR)"
                value={totalIncome}
                onChangeText={setTotalIncome}
                keyboardType="numeric"
                placeholder="e.g. 800000"
              />
              <Input
                label="Total Expense (INR)"
                value={totalExpense}
                onChangeText={setTotalExpense}
                keyboardType="numeric"
                placeholder="e.g. 500000"
              />

              {(previewIncome > 0 || previewExpense > 0) ? (
                <View style={[styles.previewBox, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
                  <View>
                    <AppText variant="caption" style={{ color: palette.textMuted }}>Net Savings</AppText>
                    <AppText
                      style={{
                        fontSize: 16,
                        fontWeight: '800',
                        color: previewSaved >= 0 ? palette.success : palette.danger,
                      }}
                    >
                      {previewSaved >= 0 ? '+' : ''}
                      {formatCurrency(previewSaved)}
                    </AppText>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <AppText variant="caption" style={{ color: palette.textMuted }}>Savings Rate</AppText>
                    <AppText style={{ fontSize: 15, fontWeight: '800', color: palette.accentTeal }}>
                      {previewRate}%
                    </AppText>
                  </View>
                </View>
              ) : null}

              <Input
                label="Notes (Optional)"
                value={notes}
                onChangeText={setNotes}
                placeholder="e.g. Salary + freelance, car purchase..."
                multiline
                numberOfLines={2}
              />

              <View style={styles.modalActions}>
                <Button title="Cancel" variant="secondary" onPress={() => setModalVisible(false)} />
                <Button
                  title={editing ? 'Update' : 'Save Year'}
                  onPress={handleSave}
                  loading={saving}
                  style={{ flex: 1 }}
                />
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <AlertDialog {...alertState} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  heroCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 15,
    marginBottom: 14,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  heroValue: {
    fontSize: 25,
    fontWeight: '800',
    marginTop: 2,
  },
  rateBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroCol: {
    flex: 1,
  },
  heroSubVal: {
    fontSize: 13.5,
    fontWeight: '800',
    marginTop: 2,
  },
  chartCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  legendRow: {
    flexDirection: 'row',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  emptyBox: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 26,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    marginTop: 10,
  },
  emptySub: {
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  yearCard: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 10,
  },
  yearAccent: {
    width: 4,
  },
  yearBody: {
    flex: 1,
    padding: 12,
  },
  yearTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 9,
  },
  yearTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  yearBadge: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  yearBadgeText: {
    fontSize: 15,
    fontWeight: '800',
  },
  savePill: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  actionBtn: {
    padding: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 11,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
  },
  statVal: {
    fontSize: 12.5,
    fontWeight: '800',
    marginTop: 2,
  },
  notes: {
    marginTop: 7,
    fontSize: 11.5,
    fontStyle: 'italic',
  },
  liveRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginBottom: 8,
  },
  liveLeft: {
    gap: 1,
  },
  liveYear: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  liveRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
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
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  quickYears: {
    gap: 8,
    paddingBottom: 12,
  },
  yearChip: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  previewBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
    marginBottom: 12,
  },
});
