import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
} from 'react-native';
import Svg, { Polyline, Line, Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ScreenContainer from '../../components/layout/ScreenContainer';
import {
  Header,
  AppText,
  SegmentPills,
  AlertDialog,
  Loader,
  Button,
} from '../../components/common';
import TradeCard from '../../components/trades/TradeCard';
import TradeFormModal from '../../components/trades/TradeFormModal';
import CloseTradeModal from '../../components/trades/CloseTradeModal';
import useFetch from '../../hooks/useFetch';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrency as formatINR } from '../../utils/format';
import {
  getTrades,
  getTradeAnalytics,
  createTrade,
  updateTrade,
  closeTrade,
  deleteTrade,
} from '../../services/tradeService';
import { getMasters, createMaster } from '../../services/masterService';
import { radius } from '../../theme';

const VIEW_TABS = [
  { key: 'trades', label: 'Trade Log' },
  { key: 'analytics', label: 'Analytics' },
];

const MODE_TABS = [
  { key: 'real', label: 'Real Trades' },
  { key: 'paper', label: 'Paper (Practice)' },
];

const PERIODS = [
  { key: 'all', label: 'All' },
  { key: 'today', label: 'Today' },
  { key: 'week', label: '7D' },
  { key: 'month', label: 'Month' },
  { key: 'year', label: 'Year' },
];

const STATUS_CHIPS = ['All', 'Open', 'Closed'];

function EquityCurve({ data = [], palette }) {
  if (!data || data.length === 0) return null;
  const W = 320;
  const H = 120;
  const pad = 12;
  const vals = [0, ...data.map((d) => Number(d.pnl) || 0)];
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const span = Math.max(1, maxV - minV);

  const pts = vals.map((v, i) => {
    const x = pad + (i / Math.max(1, vals.length - 1)) * (W - pad * 2);
    const y = pad + (1 - (v - minV) / span) * (H - pad * 2);
    return { x, y, v };
  });

  const zeroY = pad + (1 - (0 - minV) / span) * (H - pad * 2);
  const lastVal = vals[vals.length - 1];
  const strokeColor = lastVal >= 0 ? palette.success : palette.danger;

  return (
    <View style={[styles.chartCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <View style={styles.chartHeader}>
        <AppText style={[styles.sectionTitle, { color: palette.text }]}>Equity Curve (Net P&L)</AppText>
        <AppText variant="caption" style={{ color: strokeColor, fontWeight: '700' }}>
          {lastVal >= 0 ? '+' : ''}{formatINR(lastVal)}
        </AppText>
      </View>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        <Line x1={pad} y1={zeroY} x2={W - pad} y2={zeroY} stroke={palette.border} strokeDasharray="4,4" strokeWidth={1} />
        <Polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
        />
        {pts.length > 0 ? (
          <Circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r={4} fill={strokeColor} />
        ) : null}
      </Svg>
    </View>
  );
}

function BreakdownSection({ title, items = [], palette }) {
  if (!items.length) return null;
  const maxAbs = Math.max(1, ...items.map((i) => Math.abs(i.netPnl || 0)));

  return (
    <View style={[styles.cardBlock, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <AppText style={[styles.sectionTitle, { color: palette.text, marginBottom: 10 }]}>{title}</AppText>
      {items.map((row) => {
        const pct = Math.min(100, Math.round((Math.abs(row.netPnl || 0) / maxAbs) * 100));
        const pos = (row.netPnl || 0) >= 0;
        const barColor = pos ? palette.success : palette.danger;
        return (
          <View key={row.key} style={styles.breakRow}>
            <View style={styles.breakTop}>
              <AppText style={[styles.breakKey, { color: palette.text }]} numberOfLines={1}>
                {row.key}
              </AppText>
              <AppText variant="caption" style={{ color: palette.textMuted }}>
                {row.count}t • {row.winRate}%
              </AppText>
              <AppText style={[styles.breakVal, { color: barColor }]}>
                {pos ? '+' : ''}{formatINR(row.netPnl || 0)}
              </AppText>
            </View>
            <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
              <View style={[styles.fill, { width: `${pct}%`, backgroundColor: barColor }]} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

export default function TradesScreen({ navigation }) {
  const scrollRef = useScrollToTop();
  const { colors: palette, isDark } = useThemeMode();

  const [tradeMode, setTradeMode] = useState('real');
  const [view, setView] = useState('trades');
  const [period, setPeriod] = useState('all');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const isPaperMode = tradeMode === 'paper';

  const { data: trades, loading, reload: reloadTrades } = useFetch(
    () =>
      getTrades({
        period,
        status: statusFilter,
        isPaper: isPaperMode ? 'true' : 'false',
        search: search.trim() || undefined,
      }),
    [period, statusFilter, isPaperMode, search]
  );

  const { data: stats, reload: reloadStats } = useFetch(
    () => getTradeAnalytics({ period, isPaper: isPaperMode ? 'true' : 'false' }),
    [period, isPaperMode]
  );

  const { data: strategyMasters, reload: reloadStrategies } = useFetch(
    () => getMasters({ group: 'trade_strategy' }),
    []
  );
  const { data: brokerMasters, reload: reloadBrokers } = useFetch(
    () => getMasters({ group: 'trade_broker' }),
    []
  );

  const [formVisible, setFormVisible] = useState(false);
  const [editingTrade, setEditingTrade] = useState(null);
  const [closingTrade, setClosingTrade] = useState(null);
  const [saving, setSaving] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const reloadAll = () => {
    reloadTrades();
    reloadStats();
  };

  const openCreate = () => {
    setEditingTrade(null);
    setFormVisible(true);
  };

  const openEdit = (item) => {
    setEditingTrade(item);
    setFormVisible(true);
  };

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editingTrade) {
        await updateTrade(editingTrade._id, payload);
      } else {
        await createTrade(payload);
      }
      setFormVisible(false);
      reloadAll();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Save Failed',
        message: e.response?.data?.message || 'Could not save trade.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCloseConfirm = async (payload) => {
    if (!closingTrade) return;
    setSaving(true);
    try {
      await closeTrade(closingTrade._id, payload);
      setClosingTrade(null);
      reloadAll();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Close Failed',
        message: e.response?.data?.message || 'Could not close position.',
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
      title: 'Delete Trade',
      message: `Delete ${item.symbol} (${item.entryDate})?`,
      cancelText: 'Cancel',
      confirmText: 'Delete',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        await deleteTrade(item._id);
        reloadAll();
      },
    });
  };

  const handleAddStrategy = async (name) => {
    await createMaster({ group: 'trade_strategy', name, color: '#16C5D8' });
    reloadStrategies();
  };

  const handleAddBroker = async (name) => {
    await createMaster({ group: 'trade_broker', name, color: '#3B82F6' });
    reloadBrokers();
  };

  const netPnl = stats?.netPnl || 0;
  const pnlColor = netPnl >= 0 ? palette.success : palette.danger;
  const tradeList = trades || [];

  return (
    <ScreenContainer>
      <Header
        title="Trade Log (NSE/BSE)"
        onLeft={navigation.canGoBack() ? () => navigation.goBack() : undefined}
        rightIcon="add-circle-outline"
        onRight={openCreate}
      />

      <View style={{ paddingHorizontal: 16 }}>
        {/* Compact single-row switch: Trade Log / Analytics  +  Real / Paper */}
        <View style={styles.topSwitchRow}>
          <View style={[styles.compactSeg, { backgroundColor: palette.surface, borderColor: palette.border, flex: 1 }]}>
            {VIEW_TABS.map((t) => {
              const active = view === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => setView(t.key)}
                  style={[styles.compactSegBtn, active && { backgroundColor: palette.primary }]}
                >
                  <AppText
                    variant="caption"
                    style={{ color: active ? '#FFFFFF' : palette.textMuted, fontWeight: active ? '700' : '600', fontSize: 12 }}
                    numberOfLines={1}
                  >
                    {t.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.compactSeg, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            {MODE_TABS.map((m) => {
              const active = tradeMode === m.key;
              const isPaperBtn = m.key === 'paper';
              const activeBg = isPaperBtn ? palette.accentPurple : palette.success;
              return (
                <Pressable
                  key={m.key}
                  onPress={() => setTradeMode(m.key)}
                  style={[styles.compactModeBtn, active && { backgroundColor: activeBg }]}
                >
                  {isPaperBtn ? (
                    <Ionicons
                      name="flask-outline"
                      size={12}
                      color={active ? '#FFFFFF' : palette.textMuted}
                      style={{ marginRight: 3 }}
                    />
                  ) : null}
                  <AppText
                    variant="caption"
                    style={{ color: active ? '#FFFFFF' : palette.textMuted, fontWeight: active ? '700' : '600', fontSize: 11.5 }}
                  >
                    {isPaperBtn ? 'Paper' : 'Real'}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Period Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.periodRow}>
          {PERIODS.map((p) => {
            const active = period === p.key;
            return (
              <Pressable
                key={p.key}
                onPress={() => setPeriod(p.key)}
                style={[
                  styles.periodChip,
                  {
                    backgroundColor: active ? palette.primary : palette.surface,
                    borderColor: active ? palette.primary : palette.border,
                  },
                ]}
              >
                <AppText
                  variant="caption"
                  style={{ color: active ? '#FFFFFF' : palette.text, fontWeight: active ? '700' : '600' }}
                >
                  {p.label}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Hero Net P&L Card */}
        <LinearGradient
          colors={
            isPaperMode
              ? isDark ? ['#23173A', '#171C30'] : ['#F5F3FF', '#FFFFFF']
              : netPnl >= 0
                ? isDark ? ['#0F2E28', '#171C30'] : ['#ECFDF5', '#FFFFFF']
                : isDark ? ['#2F1522', '#171C30'] : ['#FFF1F2', '#FFFFFF']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.heroCard,
            {
              borderColor: isPaperMode
                ? isDark ? 'rgba(139, 92, 246, 0.3)' : 'rgba(124, 58, 237, 0.2)'
                : netPnl >= 0
                  ? isDark ? 'rgba(61, 220, 151, 0.26)' : 'rgba(5, 150, 105, 0.2)'
                  : isDark ? 'rgba(255, 92, 92, 0.28)' : 'rgba(225, 29, 72, 0.18)',
            },
          ]}
        >
          <View style={styles.heroTop}>
            <View style={styles.heroTitleRow}>
              <View style={[styles.heroIconPill, { backgroundColor: `${isPaperMode ? palette.accentPurple : pnlColor}1E` }]}>
                <Ionicons
                  name={isPaperMode ? 'flask-outline' : 'trending-up-outline'}
                  size={16}
                  color={isPaperMode ? palette.accentPurple : pnlColor}
                />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="caption" style={[styles.heroLabel, { color: palette.textMuted }]}>
                  {isPaperMode ? 'PAPER P&L (PRACTICE)' : 'NET REALIZED P&L'}
                </AppText>
                <AppText style={[styles.heroPnl, { color: pnlColor }]} numberOfLines={1}>
                  {netPnl >= 0 ? '+' : ''}{formatINR(netPnl)}
                </AppText>
              </View>
            </View>
            <View style={[styles.winPill, { backgroundColor: `${palette.accentTeal}1A` }]}>
              <AppText variant="caption" style={{ color: palette.accentTeal, fontWeight: '800', fontSize: 11 }}>
                {stats?.winRate || 0}% WIN
              </AppText>
            </View>
          </View>

          <View
            style={[
              styles.heroDivider,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' },
            ]}
          />

          <View style={styles.heroGrid}>
            <View style={styles.heroCell}>
              <AppText variant="caption" style={[styles.heroCellLabel, { color: palette.textMuted }]}>GROSS P&L</AppText>
              <AppText style={[styles.heroVal, { color: (stats?.grossPnl || 0) >= 0 ? palette.success : palette.danger }]} numberOfLines={1}>
                {(stats?.grossPnl || 0) >= 0 ? '+' : ''}{formatINR(stats?.grossPnl || 0)}
              </AppText>
            </View>
            <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
            <View style={styles.heroCell}>
              <AppText variant="caption" style={[styles.heroCellLabel, { color: palette.textMuted }]}>CHARGES</AppText>
              <AppText style={[styles.heroVal, { color: palette.text }]} numberOfLines={1}>
                {formatINR(stats?.totalBrokerage || 0)}
              </AppText>
            </View>
            <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
            <View style={styles.heroCell}>
              <AppText variant="caption" style={[styles.heroCellLabel, { color: palette.textMuted }]}>TRADES</AppText>
              <AppText style={[styles.heroVal, { color: palette.text }]} numberOfLines={1}>
                {stats?.closedTrades || 0} / {stats?.openTrades || 0} open
              </AppText>
            </View>
          </View>
        </LinearGradient>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {view === 'trades' ? (
          <>
            {/* Status Filter & Search */}
            <View style={styles.statusRow}>
              {STATUS_CHIPS.map((s) => {
                const active = statusFilter === s;
                return (
                  <Pressable
                    key={s}
                    onPress={() => setStatusFilter(s)}
                    style={[
                      styles.statusChip,
                      {
                        backgroundColor: active ? palette.surfaceAlt : palette.surface,
                        borderColor: active ? palette.primary : palette.border,
                      },
                    ]}
                  >
                    <AppText
                      variant="caption"
                      style={{ color: active ? palette.primary : palette.textMuted, fontWeight: active ? '700' : '600' }}
                    >
                      {s}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>

            <View style={[styles.searchBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Ionicons name="search-outline" size={18} color={palette.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search symbol, strategy, broker, mistake..."
                placeholderTextColor={palette.textMuted}
                style={[styles.searchInput, { color: palette.text }]}
              />
              {search ? (
                <Pressable onPress={() => setSearch('')} hitSlop={6}>
                  <Ionicons name="close-circle" size={18} color={palette.textMuted} />
                </Pressable>
              ) : null}
            </View>

            {loading && tradeList.length === 0 ? (
              <Loader text="Loading trades..." />
            ) : tradeList.length === 0 ? (
              <View style={[styles.emptyBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <Ionicons name="trending-up-outline" size={44} color={palette.textMuted} />
                <AppText style={[styles.emptyTitle, { color: palette.text }]}>
                  No trades logged yet
                </AppText>
                <AppText variant="caption" style={[styles.emptySub, { color: palette.textMuted }]}>
                  Track NSE/BSE equity, F&O, intraday & swing trades with automatic P&L, brokerage, win rate, and strategy analytics.
                </AppText>
                <Button title="Log First Trade" icon="add-outline" onPress={openCreate} style={{ marginTop: 14 }} />
              </View>
            ) : (
              tradeList.map((item) => (
                <TradeCard
                  key={item._id}
                  item={item}
                  onCloseTrade={setClosingTrade}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              ))
            )}
          </>
        ) : (
          <>
            <EquityCurve data={stats?.equityCurve || []} palette={palette} />

            {/* Core Metrics Grid */}
            <View style={styles.metricsGrid}>
              {[
                { label: 'Profit Factor', value: String(stats?.profitFactor || 0), color: palette.primary },
                { label: 'Expectancy', value: formatINR(stats?.expectancy || 0), color: (stats?.expectancy || 0) >= 0 ? palette.success : palette.danger },
                { label: 'Avg Win', value: formatINR(stats?.avgWin || 0), color: palette.success },
                { label: 'Avg Loss', value: formatINR(stats?.avgLoss || 0), color: palette.danger },
                { label: 'Largest Win', value: formatINR(stats?.largestWin || 0), color: palette.success },
                { label: 'Largest Loss', value: formatINR(stats?.largestLoss || 0), color: palette.danger },
                { label: 'Wins / Losses', value: `${stats?.winningTrades || 0}W / ${stats?.losingTrades || 0}L`, color: palette.accentTeal },
                { label: 'Open Capital', value: formatINR(stats?.openCapital || 0), color: palette.accentPurple },
              ].map((m) => (
                <View key={m.label} style={[styles.metricCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                  <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }}>{m.label}</AppText>
                  <AppText style={[styles.metricVal, { color: m.color }]} numberOfLines={1}>
                    {m.value}
                  </AppText>
                </View>
              ))}
            </View>

            {/* Best & Worst Stock */}
            {(stats?.bestSymbol || stats?.worstSymbol) ? (
              <View style={styles.bwRow}>
                {stats?.bestSymbol ? (
                  <View style={[styles.bwCard, { backgroundColor: palette.surface, borderColor: `${palette.success}55` }]}>
                    <AppText variant="caption" style={{ color: palette.textMuted }}>Best Stock</AppText>
                    <AppText style={{ color: palette.text, fontWeight: '800', fontSize: 15, marginTop: 2 }}>
                      {stats.bestSymbol.key}
                    </AppText>
                    <AppText variant="caption" style={{ color: palette.success, fontWeight: '700' }}>
                      +{formatINR(stats.bestSymbol.netPnl)}
                    </AppText>
                  </View>
                ) : null}
                {stats?.worstSymbol ? (
                  <View style={[styles.bwCard, { backgroundColor: palette.surface, borderColor: `${palette.danger}55` }]}>
                    <AppText variant="caption" style={{ color: palette.textMuted }}>Worst Stock</AppText>
                    <AppText style={{ color: palette.text, fontWeight: '800', fontSize: 15, marginTop: 2 }}>
                      {stats.worstSymbol.key}
                    </AppText>
                    <AppText variant="caption" style={{ color: palette.danger, fontWeight: '700' }}>
                      {formatINR(stats.worstSymbol.netPnl)}
                    </AppText>
                  </View>
                ) : null}
              </View>
            ) : null}

            <BreakdownSection title="Strategy Performance" items={stats?.strategyBreakdown || []} palette={palette} />
            <BreakdownSection title="Segment Breakdown" items={stats?.segmentBreakdown || []} palette={palette} />
            <BreakdownSection title="Trade Type Breakdown" items={stats?.tradeTypeBreakdown || []} palette={palette} />
            <BreakdownSection title="Trading Psychology" items={stats?.emotionBreakdown || []} palette={palette} />
          </>
        )}
      </ScrollView>

      <TradeFormModal
        visible={formVisible}
        editing={editingTrade}
        defaultIsPaper={isPaperMode}
        strategyMasters={strategyMasters || []}
        brokerMasters={brokerMasters || []}
        onAddStrategy={handleAddStrategy}
        onAddBroker={handleAddBroker}
        onSave={handleSave}
        onClose={() => setFormVisible(false)}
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

      <CloseTradeModal
        visible={Boolean(closingTrade)}
        trade={closingTrade}
        onConfirm={handleCloseConfirm}
        onClose={() => setClosingTrade(null)}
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
  topSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  compactSeg: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: radius.pill,
    padding: 3,
    gap: 2,
  },
  compactSegBtn: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactModeBtn: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodRow: {
    gap: 8,
    paddingBottom: 12,
  },
  periodChip: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  heroCard: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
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
  heroLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  heroPnl: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 1,
  },
  winPill: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  heroDivider: {
    height: 1,
    marginVertical: 10,
  },
  heroGrid: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroCell: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  heroSep: {
    width: 1,
    height: 24,
  },
  heroCellLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  heroVal: {
    fontSize: 12,
    fontWeight: '800',
    marginTop: 1,
  },
  statusRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  statusChip: {
    flex: 1,
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingVertical: 7,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    marginBottom: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
  },
  emptyBox: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    marginTop: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  emptySub: {
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  chartCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  metricCard: {
    width: '48.5%',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  metricVal: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 3,
  },
  bwRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  bwCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  cardBlock: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  breakRow: {
    marginBottom: 10,
  },
  breakTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  breakKey: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  breakVal: {
    fontSize: 12.5,
    fontWeight: '700',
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
});
