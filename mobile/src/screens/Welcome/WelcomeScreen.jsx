import React, { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, RefreshControl, Dimensions, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../../components/layout/ScreenContainer';
import { Header, AppText, Loader, FadeSlideIn, ScalePressable } from '../../components/common';
import RingStat from '../../components/charts/RingStat';
import BarComparisonChart from '../../components/charts/BarComparisonChart';
import TransactionItem from '../../components/transactions/TransactionItem';
import useFetch from '../../hooks/useFetch';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
import { getDashboard } from '../../services/insightService';
import { onDataMutated } from '../../services/api';
import { formatCurrencyExact } from '../../utils/format';
import { colors, radius } from '../../theme';

const PERIODS = [
  { key: 'all', label: 'All Time', icon: 'infinite-outline' },
  { key: 'today', label: 'Today', icon: 'today-outline' },
  { key: 'yesterday', label: 'Yesterday', icon: 'time-outline' },
  { key: 'week', label: 'This Week', icon: 'calendar-outline' },
  { key: 'month', label: 'This Month', icon: 'calendar-number-outline' },
  { key: 'year', label: 'This Year', icon: 'sparkles-outline' },
];

const RING_COLORS = [colors.accentPurple, colors.accentTeal, colors.accentOrange, colors.primary];
const CHART_WIDTH = Dimensions.get('window').width - 64;

export default function WelcomeScreen({ navigation }) {
  const scrollRef = useScrollToTop();
  const { isDark, colors: palette } = useThemeMode();
  const [period, setPeriod] = useState('all');
  const { data, loading, reload } = useFetch(() => getDashboard({ period }), [period]);

  useEffect(() => onDataMutated(() => reload()), [reload]);

  const activePeriodLabel = PERIODS.find((p) => p.key === period)?.label || 'All Time';

  const cashflow = data?.cashflow || { income: 0, expense: 0, balance: 0, savingsRate: 0, netWorth: 0 };
  const assets = data?.assets || { totalValue: 0, count: 0, breakdown: [] };
  const goals = data?.goals || { totalSaved: 0, totalTarget: 0, percent: 0, activeCount: 0, completedCount: 0 };
  const plans = data?.plans || { total: 0, completed: 0, percent: 0, plannedBudget: 0 };
  const lifestyle = data?.lifestyle || { placesCount: 0, placesSpent: 0, booksTotal: 0, booksReading: 0, pagesRead: 0 };

  return (
    <ScreenContainer>
      <Header
        title="Dashboard"
        leftIcon="menu"
        onLeft={() => navigation.navigate('More')}
        rightIcon="person-circle-outline"
        onRight={() => navigation.navigate('Profile')}
      />

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={colors.primary} />}
      >
        {loading && !data ? <Loader text="Loading dashboard..." /> : null}

        {/* Dynamic Period Filter Bar */}
        <View style={[styles.periodDock, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.periodScroll}>
            {PERIODS.map((p) => {
              const active = period === p.key;
              return (
                <ScalePressable key={p.key} onPress={() => setPeriod(p.key)} scaleTo={0.94}>
                  {active ? (
                    <LinearGradient
                      colors={colors.fabGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.periodChipActive}
                    >
                      <Ionicons name={p.icon} size={14} color="#FFFFFF" />
                      <AppText variant="caption" style={styles.periodTextActive}>
                        {p.label}
                      </AppText>
                    </LinearGradient>
                  ) : (
                    <View style={styles.periodChip}>
                      <Ionicons name={p.icon} size={14} color={colors.textMuted} />
                      <AppText variant="caption" style={styles.periodText}>
                        {p.label}
                      </AppText>
                    </View>
                  )}
                </ScalePressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Net Worth & Cashflow Hero Card */}
        <FadeSlideIn delay={40}>
          <LinearGradient colors={isDark ? ['#272042', '#1A1A2E'] : ['#FFFFFF', '#EEF2FF']} style={[styles.heroCard, { borderColor: palette.border }]}>
          <View style={styles.heroTop}>
            <View>
              <AppText variant="caption" style={{ color: colors.primary, fontWeight: '700' }}>
                TOTAL NET WORTH ({activePeriodLabel.toUpperCase()})
              </AppText>
              <AppText variant="h1" style={styles.netWorth}>
                {formatCurrencyExact(cashflow.netWorth)}
              </AppText>
            </View>
            <View style={styles.rateBadge}>
              <AppText variant="caption" style={styles.rateText}>
                {cashflow.savingsRate}% Saved
              </AppText>
            </View>
          </View>

          <View style={styles.heroDivider} />

          <View style={styles.cashRow}>
            <Pressable style={styles.cashCol} onPress={() => navigation.navigate('IncomeTracker')}>
              <AppText variant="caption">Income</AppText>
              <AppText style={[styles.cashAmt, { color: colors.success }]}>
                +{formatCurrencyExact(cashflow.income)}
              </AppText>
            </Pressable>
            <Pressable style={styles.cashCol} onPress={() => navigation.navigate('ExpenseTracker')}>
              <AppText variant="caption">Expenses</AppText>
              <AppText style={[styles.cashAmt, { color: colors.danger }]}>
                -{formatCurrencyExact(cashflow.expense)}
              </AppText>
            </Pressable>
            <View style={styles.cashCol}>
              <AppText variant="caption">Cash Balance</AppText>
              <AppText style={styles.cashAmt}>{formatCurrencyExact(cashflow.balance)}</AppText>
            </View>
          </View>
          </LinearGradient>
        </FadeSlideIn>

        {/* Income vs Expense Monthly Bar Comparison */}
        <FadeSlideIn delay={100}>
          <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <View style={styles.cardHeader}>
              <AppText variant="h2">Income vs Expense</AppText>
              <AppText variant="caption">Last 6 months</AppText>
            </View>
            <BarComparisonChart data={data?.monthlyComparison || []} width={CHART_WIDTH} height={145} />
          </View>
        </FadeSlideIn>

        {/* Expense Category Rings */}
        <Pressable style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]} onPress={() => navigation.navigate('ExpenseTracker')}>
          <View style={styles.cardHeader}>
            <AppText variant="h2">Top Expense Categories</AppText>
            <AppText variant="caption" style={styles.linkText}>View All →</AppText>
          </View>
          {(data?.expenseCategories || []).length > 0 ? (
            <View style={styles.ringsRow}>
              {data.expenseCategories.map((c, i) => (
                <View key={c.category} style={styles.ringItem}>
                  <RingStat percent={c.percent} color={RING_COLORS[i % RING_COLORS.length]} size={64} stroke={7} />
                  <AppText variant="caption" style={styles.ringLabel} numberOfLines={1}>
                    {c.category}
                  </AppText>
                </View>
              ))}
            </View>
          ) : (
            <AppText variant="caption">No expenses logged yet</AppText>
          )}
        </Pressable>

        {/* Assets & Savings Goals Side-by-Side */}
        <View style={styles.dualRow}>
          <Pressable style={[styles.halfCard, { backgroundColor: palette.surface, borderColor: palette.border }]} onPress={() => navigation.navigate('AssetPortfolio')}>
            <View style={styles.halfTop}>
              <Ionicons name="briefcase-outline" size={18} color={colors.accentTeal} />
              <AppText variant="caption" style={styles.halfTitle}>Assets</AppText>
            </View>
            <AppText style={[styles.halfVal, { color: colors.accentTeal }]}>
              {formatCurrencyExact(assets.totalValue)}
            </AppText>
            <AppText variant="caption">{assets.count} holdings</AppText>
          </Pressable>

          <Pressable style={[styles.halfCard, { backgroundColor: palette.surface, borderColor: palette.border }]} onPress={() => navigation.navigate('SavingsGoals')}>
            <View style={styles.halfTop}>
              <Ionicons name="disc-outline" size={18} color={colors.primary} />
              <AppText variant="caption" style={styles.halfTitle}>Savings Goals</AppText>
            </View>
            <AppText style={[styles.halfVal, { color: colors.primary }]}>
              {goals.percent}%
            </AppText>
            <AppText variant="caption">
              {goals.activeCount} active • {goals.completedCount} done
            </AppText>
          </Pressable>
        </View>

        {/* Today's Plans & Lifestyle */}
        <View style={styles.dualRow}>
          <Pressable style={[styles.halfCard, { backgroundColor: palette.surface, borderColor: palette.border }]} onPress={() => navigation.navigate('DailyPlans')}>
            <View style={styles.halfTop}>
              <Ionicons name="checkbox-outline" size={18} color={colors.accentPurple} />
              <AppText variant="caption" style={styles.halfTitle}>Today's Plans</AppText>
            </View>
            <AppText style={[styles.halfVal, { color: colors.accentPurple }]}>
              {plans.completed}/{plans.total}
            </AppText>
            <AppText variant="caption">{plans.percent}% completed</AppText>
          </Pressable>

          <Pressable style={[styles.halfCard, { backgroundColor: palette.surface, borderColor: palette.border }]} onPress={() => navigation.navigate('BooksLibrary')}>
            <View style={styles.halfTop}>
              <Ionicons name="book-outline" size={18} color="#EC4899" />
              <AppText variant="caption" style={styles.halfTitle}>Books & Places</AppText>
            </View>
            <AppText style={[styles.halfVal, { color: '#EC4899' }]}>
              {lifestyle.booksTotal} Books
            </AppText>
            <AppText variant="caption">{lifestyle.placesCount} places visited</AppText>
          </Pressable>
        </View>

        {/* Recent Transactions */}
        <View style={styles.recentHeader}>
          <AppText variant="h2">Recent Transactions</AppText>
          <Pressable onPress={() => navigation.navigate('ExpenseTracker')}>
            <AppText variant="caption" style={styles.linkText}>See All →</AppText>
          </Pressable>
        </View>
        {(data?.recentTransactions || []).length > 0 ? (
          data.recentTransactions.map((item, idx) => (
            <TransactionItem key={item._id} item={item} index={idx} />
          ))
        ) : (
          <View style={styles.card}>
            <AppText variant="caption">No transactions yet. Tap + to add one!</AppText>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  periodDock: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    padding: 5,
    marginBottom: 16,
  },
  periodScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  periodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.pill,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  periodChipActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  periodText: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  periodTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  heroCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    marginBottom: 18,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  netWorth: {
    fontSize: 28,
    marginTop: 4,
  },
  rateBadge: {
    backgroundColor: 'rgba(61, 220, 151, 0.18)',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  rateText: {
    color: colors.success,
    fontWeight: '700',
  },
  heroDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  cashRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cashCol: {
    flex: 1,
  },
  cashAmt: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 3,
  },
  sectionLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginBottom: 8,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 16,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  linkText: {
    color: colors.primary,
    fontWeight: '600',
  },
  emptyChart: {
    paddingVertical: 28,
    alignItems: 'center',
  },
  ringsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  ringItem: {
    alignItems: 'center',
    width: '23%',
  },
  ringLabel: {
    marginTop: 6,
    color: colors.text,
    fontSize: 11,
  },
  dualRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  halfCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
  },
  halfTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  halfTitle: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  halfVal: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
});
