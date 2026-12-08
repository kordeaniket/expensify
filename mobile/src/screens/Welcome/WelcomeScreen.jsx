import React, { useState } from 'react';
import { View, ScrollView, Pressable, RefreshControl, Dimensions, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../../components/layout/ScreenContainer';
import { Header, AppText, FAB, SegmentPills, Loader } from '../../components/common';
import RingStat from '../../components/charts/RingStat';
import AreaChart from '../../components/charts/AreaChart';
import BarComparisonChart from '../../components/charts/BarComparisonChart';
import QuickNavGrid from '../../components/dashboard/QuickNavGrid';
import TransactionItem from '../../components/transactions/TransactionItem';
import useFetch from '../../hooks/useFetch';
import { getDashboard } from '../../services/insightService';
import { formatCurrencyExact } from '../../utils/format';
import { colors, radius } from '../../theme';

const RANGES = [
  { key: 'daily', label: 'Daily' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'yearly', label: 'Yearly' },
];

const TREND_TYPES = [
  { key: 'expense', label: 'Expense' },
  { key: 'income', label: 'Income' },
];

const RING_COLORS = [colors.accentPurple, colors.accentTeal, colors.accentOrange, colors.primary];
const CHART_WIDTH = Dimensions.get('window').width - 64;

export default function WelcomeScreen({ navigation }) {
  const [range, setRange] = useState('daily');
  const [trendType, setTrendType] = useState('expense');
  const { data, loading, reload } = useFetch(() => getDashboard({ range }), [range]);

  const cashflow = data?.cashflow || { income: 0, expense: 0, balance: 0, savingsRate: 0, netWorth: 0 };
  const assets = data?.assets || { totalValue: 0, count: 0, breakdown: [] };
  const goals = data?.goals || { totalSaved: 0, totalTarget: 0, percent: 0, activeCount: 0, completedCount: 0 };
  const plans = data?.plans || { total: 0, completed: 0, percent: 0, plannedBudget: 0 };
  const lifestyle = data?.lifestyle || { placesCount: 0, placesSpent: 0, booksTotal: 0, booksReading: 0, pagesRead: 0 };

  const activeTrend = trendType === 'income' ? data?.incomeTrend || [] : data?.expenseTrend || [];
  const trendColor = trendType === 'income' ? colors.success : colors.primary;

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
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={colors.primary} />}
      >
        {loading && !data ? <Loader text="Loading dashboard..." /> : null}

        {/* Net Worth & Cashflow Hero Card */}
        <LinearGradient colors={['#272042', '#1A1A2E']} style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View>
              <AppText variant="caption" style={{ color: colors.primary, fontWeight: '700' }}>
                TOTAL NET WORTH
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

        {/* Quick Navigation Grid */}
        <AppText variant="caption" style={styles.sectionLabel}>QUICK ACCESS</AppText>
        <QuickNavGrid onNavigate={(route) => navigation.navigate(route)} />

        {/* Cashflow Trend Area Chart */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <AppText variant="h2">Cashflow Trend</AppText>
            <Pressable onPress={() => navigation.navigate('Insight')}>
              <AppText variant="caption" style={styles.linkText}>Full Insights →</AppText>
            </Pressable>
          </View>

          <View style={{ marginBottom: 10 }}>
            <SegmentPills options={RANGES} active={range} onChange={setRange} />
          </View>
          <View style={{ marginBottom: 12 }}>
            <SegmentPills options={TREND_TYPES} active={trendType} onChange={setTrendType} />
          </View>

          {activeTrend.length >= 2 ? (
            <AreaChart data={activeTrend} width={CHART_WIDTH} height={150} color={trendColor} />
          ) : (
            <View style={styles.emptyChart}>
              <AppText variant="caption">Add at least 2 entries to view the {trendType} trend curve</AppText>
            </View>
          )}
        </View>

        {/* Income vs Expense Monthly Bar Comparison */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <AppText variant="h2">Income vs Expense</AppText>
            <AppText variant="caption">Last 6 months</AppText>
          </View>
          <BarComparisonChart data={data?.monthlyComparison || []} width={CHART_WIDTH} height={145} />
        </View>

        {/* Expense Category Rings */}
        <Pressable style={styles.card} onPress={() => navigation.navigate('ExpenseTracker')}>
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
          <Pressable style={styles.halfCard} onPress={() => navigation.navigate('AssetPortfolio')}>
            <View style={styles.halfTop}>
              <Ionicons name="briefcase-outline" size={18} color={colors.accentTeal} />
              <AppText variant="caption" style={styles.halfTitle}>Assets</AppText>
            </View>
            <AppText style={[styles.halfVal, { color: colors.accentTeal }]}>
              {formatCurrencyExact(assets.totalValue)}
            </AppText>
            <AppText variant="caption">{assets.count} holdings</AppText>
          </Pressable>

          <Pressable style={styles.halfCard} onPress={() => navigation.navigate('SavingsGoals')}>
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
          <Pressable style={styles.halfCard} onPress={() => navigation.navigate('DailyPlans')}>
            <View style={styles.halfTop}>
              <Ionicons name="checkbox-outline" size={18} color={colors.accentPurple} />
              <AppText variant="caption" style={styles.halfTitle}>Today's Plans</AppText>
            </View>
            <AppText style={[styles.halfVal, { color: colors.accentPurple }]}>
              {plans.completed}/{plans.total}
            </AppText>
            <AppText variant="caption">{plans.percent}% completed</AppText>
          </Pressable>

          <Pressable style={styles.halfCard} onPress={() => navigation.navigate('BooksLibrary')}>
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

      <FAB onPress={() => navigation.navigate('AddTransaction')} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingBottom: 100,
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
