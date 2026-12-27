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
import { formatCurrency, formatCurrencyExact } from '../../utils/format';
import { radius } from '../../theme';

const PERIODS = [
  { key: 'all', label: 'All Time', icon: 'infinite-outline' },
  { key: 'today', label: 'Today', icon: 'today-outline' },
  { key: 'yesterday', label: 'Yesterday', icon: 'time-outline' },
  { key: 'week', label: 'Week', icon: 'calendar-outline' },
  { key: 'month', label: 'Month', icon: 'calendar-number-outline' },
  { key: 'year', label: 'Year', icon: 'sparkles-outline' },
];

const CHART_WIDTH = Dimensions.get('window').width - 64;

function ModuleCard({
  icon,
  color,
  title,
  value,
  sub,
  badge,
  progress,
  fullWidth = false,
  onPress,
  palette,
}) {
  if (fullWidth) {
    return (
      <ScalePressable onPress={onPress} scaleTo={0.98} style={styles.moduleFullWrap}>
        <View style={[styles.moduleCardFull, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.moduleFullRow}>
            <View style={[styles.moduleIconFull, { backgroundColor: `${color}1C` }]}>
              <Ionicons name={icon} size={20} color={color} />
            </View>

            <View style={styles.moduleFullMid}>
              <View style={styles.moduleFullTitleRow}>
                <AppText style={[styles.moduleFullTitle, { color: palette.text }]} numberOfLines={1}>
                  {title}
                </AppText>
                {badge ? (
                  <View style={[styles.moduleBadge, { backgroundColor: `${color}18` }]}>
                    <AppText variant="caption" style={{ color, fontSize: 10, fontWeight: '800' }} numberOfLines={1}>
                      {badge}
                    </AppText>
                  </View>
                ) : null}
              </View>
              <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11.5 }} numberOfLines={1}>
                {sub}
              </AppText>
            </View>

            <View style={styles.moduleFullRight}>
              <AppText style={[styles.moduleFullValue, { color: palette.text }]} numberOfLines={1}>
                {value}
              </AppText>
              <Ionicons name="chevron-forward" size={15} color={palette.textMuted} />
            </View>
          </View>

          {typeof progress === 'number' ? (
            <View style={[styles.progTrack, { backgroundColor: palette.surfaceAlt, marginTop: 10 }]}>
              <View
                style={[
                  styles.progFill,
                  { width: `${Math.min(100, Math.max(0, progress))}%`, backgroundColor: color },
                ]}
              />
            </View>
          ) : null}
        </View>
      </ScalePressable>
    );
  }

  return (
    <ScalePressable onPress={onPress} scaleTo={0.96} style={styles.moduleWrap}>
      <View style={[styles.moduleCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <View style={styles.moduleTop}>
          <View style={[styles.moduleIcon, { backgroundColor: `${color}1C` }]}>
            <Ionicons name={icon} size={18} color={color} />
          </View>
          {badge ? (
            <View style={[styles.moduleBadge, { backgroundColor: `${color}18` }]}>
              <AppText variant="caption" style={{ color, fontSize: 10, fontWeight: '800' }} numberOfLines={1}>
                {badge}
              </AppText>
            </View>
          ) : (
            <Ionicons name="chevron-forward" size={14} color={palette.textMuted} />
          )}
        </View>

        <AppText variant="caption" style={[styles.moduleTitle, { color: palette.textMuted }]} numberOfLines={1}>
          {title}
        </AppText>
        <AppText style={[styles.moduleValue, { color: palette.text }]} numberOfLines={1}>
          {value}
        </AppText>
        <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }} numberOfLines={1}>
          {sub}
        </AppText>

        {typeof progress === 'number' ? (
          <View style={[styles.progTrack, { backgroundColor: palette.surfaceAlt }]}>
            <View
              style={[
                styles.progFill,
                { width: `${Math.min(100, Math.max(0, progress))}%`, backgroundColor: color },
              ]}
            />
          </View>
        ) : null}
      </View>
    </ScalePressable>
  );
}

export default function WelcomeScreen({ navigation }) {
  const scrollRef = useScrollToTop();
  const { isDark, colors: palette } = useThemeMode();
  const [period, setPeriod] = useState('all');
  const { data, loading, reload } = useFetch(() => getDashboard({ period }), [period]);

  useEffect(() => onDataMutated(() => reload()), [reload]);

  const activePeriodLabel = PERIODS.find((p) => p.key === period)?.label || 'All Time';
  const RING_COLORS = [palette.accentPurple, palette.accentTeal, palette.accentOrange, palette.primary];

  const cashflow = data?.cashflow || { income: 0, expense: 0, balance: 0, savingsRate: 0, netWorth: 0 };
  const assets = data?.assets || { totalValue: 0, count: 0, breakdown: [] };
  const loans = data?.loans || { clientCount: 0, principalOutstanding: 0, interestEarned: 0 };
  const trades = data?.trades || { total: 0, open: 0, closed: 0, netPnl: 0, winRate: 0 };
  const diet = data?.diet || { totalMeals: 0, completedMeals: 0, caloriesConsumed: 0, targetCalories: 2000, percent: 0, waterGlasses: 0, targetWaterGlasses: 8 };
  const documents = data?.documents || { total: 0, personal: 0, company: 0, pinned: 0 };
  const goals = data?.goals || { totalSaved: 0, totalTarget: 0, percent: 0, activeCount: 0, completedCount: 0 };
  const plans = data?.plans || { total: 0, completed: 0, percent: 0, plannedBudget: 0 };
  const lifestyle = data?.lifestyle || { placesCount: 0, placesSpent: 0, booksTotal: 0, booksReading: 0, booksCompleted: 0, pagesRead: 0 };

  const tradeColor = trades.netPnl >= 0 ? palette.success : palette.danger;

  return (
    <ScreenContainer>
      <Header
        title="Dashboard"
        leftIcon="grid-outline"
        onLeft={() => navigation.navigate('More')}
        rightIcon="person-circle-outline"
        onRight={() => navigation.navigate('Profile')}
      />

      <View style={styles.pinnedTop}>
        {/* Dynamic Period Filter Bar */}
        <View style={[styles.periodDock, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.periodScroll}>
            {PERIODS.map((p) => {
              const active = period === p.key;
              return (
                <ScalePressable key={p.key} onPress={() => setPeriod(p.key)} scaleTo={0.94}>
                  {active ? (
                    <LinearGradient
                      colors={palette.fabGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.periodChipActive}
                    >
                      <Ionicons name={p.icon} size={13} color="#FFFFFF" />
                      <AppText variant="caption" style={styles.periodTextActive}>
                        {p.label}
                      </AppText>
                    </LinearGradient>
                  ) : (
                    <View style={styles.periodChip}>
                      <Ionicons name={p.icon} size={13} color={palette.textMuted} />
                      <AppText variant="caption" style={{ color: palette.textMuted, fontWeight: '600' }}>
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
        <LinearGradient
          colors={isDark ? ['#272042', '#1A1A2E'] : ['#FFFFFF', '#EEF2FF']}
          style={[styles.heroCard, { borderColor: palette.border }]}
        >
          <View style={styles.heroTop}>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" style={{ color: palette.primary, fontWeight: '700', letterSpacing: 0.6 }}>
                TOTAL NET WORTH • {activePeriodLabel.toUpperCase()}
              </AppText>
              <AppText variant="h1" style={[styles.netWorth, { color: palette.text }]}>
                {formatCurrencyExact(assets.totalValue)}
              </AppText>
            </View>
            <View style={[styles.rateBadge, { backgroundColor: `${palette.success}22` }]}>
              <AppText variant="caption" style={{ color: palette.success, fontWeight: '700' }}>
                {cashflow.savingsRate}% Saved
              </AppText>
            </View>
          </View>

          <View style={[styles.heroDivider, { backgroundColor: palette.border }]} />

          <View style={styles.cashRow}>
            <Pressable style={styles.cashCol} onPress={() => navigation.navigate('IncomeTracker')}>
              <AppText variant="caption" style={{ color: palette.textMuted }}>Income</AppText>
              <AppText style={[styles.cashAmt, { color: palette.success }]} numberOfLines={1}>
                +{formatCurrency(cashflow.income)}
              </AppText>
            </Pressable>
            <Pressable style={styles.cashCol} onPress={() => navigation.navigate('ExpenseTracker')}>
              <AppText variant="caption" style={{ color: palette.textMuted }}>Expenses</AppText>
              <AppText style={[styles.cashAmt, { color: palette.danger }]} numberOfLines={1}>
                -{formatCurrency(cashflow.expense)}
              </AppText>
            </Pressable>
            <View style={styles.cashCol}>
              <AppText variant="caption" style={{ color: palette.textMuted }}>Balance</AppText>
              <AppText style={[styles.cashAmt, { color: palette.text }]} numberOfLines={1}>
                {formatCurrency(cashflow.balance)}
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
        {loading && !data ? <Loader text="Loading dashboard..." /> : null}

        {/* Section 1: Wealth, Trading & Lending */}
        <FadeSlideIn delay={70}>
          <View style={styles.sectionHeader}>
            <AppText variant="caption" style={[styles.sectionLabel, { color: palette.textMuted }]}>
              WEALTH & TRADING
            </AppText>
          </View>
          <View style={styles.moduleStack}>
            <ModuleCard
              fullWidth
              icon="trending-up-outline"
              color={tradeColor}
              title="Trade Log (NSE/BSE)"
              value={`${trades.netPnl >= 0 ? '+' : ''}${formatCurrency(trades.netPnl)}`}
              sub={`${trades.closed} closed • ${trades.open} open`}
              badge={`${trades.winRate}% Win`}
              onPress={() => navigation.navigate('Trades')}
              palette={palette}
            />
            <ModuleCard
              fullWidth
              icon="people-outline"
              color={palette.accentOrange}
              title="Interest Ledger"
              value={formatCurrency(loans.principalOutstanding)}
              sub={`Earned: ${formatCurrency(loans.interestEarned)}`}
              badge={`${loans.clientCount} clients`}
              onPress={() => navigation.navigate('Interest')}
              palette={palette}
            />
            <ModuleCard
              fullWidth
              icon="briefcase-outline"
              color={palette.accentTeal}
              title="Asset Portfolio"
              value={formatCurrency(assets.totalValue)}
              sub={`${assets.count} holdings`}
              onPress={() => navigation.navigate('Assets')}
              palette={palette}
            />
            <ModuleCard
              fullWidth
              icon="disc-outline"
              color={palette.primary}
              title="Savings Goals"
              value={`${goals.percent}%`}
              sub={`${formatCurrency(goals.totalSaved)} saved`}
              badge={`${goals.activeCount} active`}
              progress={goals.percent}
              onPress={() => navigation.navigate('Goals')}
              palette={palette}
            />
          </View>
        </FadeSlideIn>

        {/* Section 2: Health, Plans, Docs & Lifestyle */}
        <FadeSlideIn delay={110}>
          <View style={styles.sectionHeader}>
            <AppText variant="caption" style={[styles.sectionLabel, { color: palette.textMuted }]}>
              LIFE, HEALTH & VAULT
            </AppText>
          </View>
          <View style={styles.moduleStack}>
            <ModuleCard
              fullWidth
              icon="nutrition-outline"
              color={palette.success}
              title="Diet Plan (Today)"
              value={`${diet.caloriesConsumed} kcal`}
              sub={`Water ${diet.waterGlasses}/${diet.targetWaterGlasses} • ${diet.completedMeals}/${diet.totalMeals} meals`}
              badge={`${diet.percent}%`}
              progress={diet.percent}
              onPress={() => navigation.navigate('Diet')}
              palette={palette}
            />
            <ModuleCard
              fullWidth
              icon="folder-outline"
              color={palette.accentPurple}
              title="Documents Vault"
              value={`${documents.total} Docs`}
              sub={`${documents.personal} personal • ${documents.company} company`}
              badge={documents.pinned ? `${documents.pinned} pin` : null}
              onPress={() => navigation.navigate('Docs')}
              palette={palette}
            />
            <ModuleCard
              fullWidth
              icon="today-outline"
              color="#3B82F6"
              title="Daily Plans"
              value={`${plans.completed}/${plans.total}`}
              sub={`${plans.percent}% completed`}
              progress={plans.percent}
              onPress={() => navigation.navigate('Plans')}
              palette={palette}
            />
            <ModuleCard
              fullWidth
              icon="book-outline"
              color="#EC4899"
              title="Books Library"
              value={`${lifestyle.booksTotal} Books`}
              sub={`${lifestyle.booksCompleted || 0} completed • ${lifestyle.pagesRead || 0} pages`}
              badge={`${lifestyle.booksReading} reading`}
              onPress={() => navigation.navigate('Books')}
              palette={palette}
            />
            <ModuleCard
              fullWidth
              icon="location-outline"
              color={palette.accentOrange}
              title="Visited Places"
              value={`${lifestyle.placesCount} Places`}
              sub={`Spent: ${formatCurrency(lifestyle.placesSpent || 0)}`}
              onPress={() => navigation.navigate('Places')}
              palette={palette}
            />
          </View>
        </FadeSlideIn>

        {/* Income vs Expense Monthly Bar Comparison */}
        <FadeSlideIn delay={140}>
          <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <View style={styles.cardHeader}>
              <AppText variant="h2" style={{ color: palette.text }}>Income vs Expense</AppText>
              <AppText variant="caption" style={{ color: palette.textMuted }}>Last 6 months</AppText>
            </View>
            <BarComparisonChart data={data?.monthlyComparison || []} width={CHART_WIDTH} height={145} />
          </View>
        </FadeSlideIn>

        {/* Expense Category Rings */}
        <Pressable
          style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
          onPress={() => navigation.navigate('ExpenseTracker')}
        >
          <View style={styles.cardHeader}>
            <AppText variant="h2" style={{ color: palette.text }}>Top Expense Categories</AppText>
            <AppText variant="caption" style={{ color: palette.primary, fontWeight: '700' }}>View All →</AppText>
          </View>
          {(data?.expenseCategories || []).length > 0 ? (
            <View style={styles.ringsRow}>
              {data.expenseCategories.map((c, i) => (
                <View key={c.category} style={styles.ringItem}>
                  <RingStat percent={c.percent} color={RING_COLORS[i % RING_COLORS.length]} size={64} stroke={7} />
                  <AppText variant="caption" style={[styles.ringLabel, { color: palette.text }]} numberOfLines={1}>
                    {c.category}
                  </AppText>
                </View>
              ))}
            </View>
          ) : (
            <AppText variant="caption" style={{ color: palette.textMuted }}>No expenses logged yet</AppText>
          )}
        </Pressable>

        {/* Recent Transactions */}
        <View style={styles.recentHeader}>
          <AppText variant="h2" style={{ color: palette.text }}>Recent Transactions</AppText>
          <Pressable onPress={() => navigation.navigate('ExpenseTracker')}>
            <AppText variant="caption" style={{ color: palette.primary, fontWeight: '700' }}>See All →</AppText>
          </Pressable>
        </View>
        {(data?.recentTransactions || []).length > 0 ? (
          data.recentTransactions.map((item, idx) => (
            <TransactionItem key={item._id} item={item} index={idx} />
          ))
        ) : (
          <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <AppText variant="caption" style={{ color: palette.textMuted }}>
              No transactions yet. Open Income or Expenses to add one!
            </AppText>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  pinnedTop: {
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 32,
  },
  periodDock: {
    borderWidth: 1,
    borderRadius: radius.pill,
    padding: 5,
    marginBottom: 14,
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
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  periodChipActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.pill,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  periodTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  heroCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 16,
    marginBottom: 8,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  netWorth: {
    fontSize: 27,
    marginTop: 3,
  },
  rateBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  heroDivider: {
    height: 1,
    marginVertical: 13,
  },
  cashRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  cashCol: {
    flex: 1,
  },
  cashAmt: {
    fontSize: 13.5,
    fontWeight: '800',
    marginTop: 2,
  },
  sectionHeader: {
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  moduleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  moduleStack: {
    gap: 10,
    marginBottom: 16,
  },
  moduleFullWrap: {
    width: '100%',
  },
  moduleCardFull: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  moduleFullRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  moduleIconFull: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moduleFullMid: {
    flex: 1,
    gap: 2,
  },
  moduleFullTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  moduleFullTitle: {
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
  },
  moduleFullRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  moduleFullValue: {
    fontSize: 15,
    fontWeight: '800',
  },
  moduleWrap: {
    width: '48.4%',
  },
  moduleCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
  },
  moduleTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  moduleIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moduleBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
    maxWidth: 78,
  },
  moduleTitle: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  moduleValue: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
    marginBottom: 1,
  },
  progTrack: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 8,
  },
  progFill: {
    height: '100%',
    borderRadius: 3,
  },
  card: {
    borderWidth: 1,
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
    fontSize: 11,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
});
