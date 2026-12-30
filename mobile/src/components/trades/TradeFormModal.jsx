import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  View,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AppText,
  Input,
  Button,
  Dropdown,
  DatePicker,
  SegmentPills,
} from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrency as formatINR } from '../../utils/format';

const DIRECTION_OPTS = [
  { key: 'BUY', label: 'BUY (Long)' },
  { key: 'SELL', label: 'SELL (Short)' },
];

const STATUS_OPTS = [
  { key: 'Open', label: 'Open Position' },
  { key: 'Closed', label: 'Closed Trade' },
];

const TRADE_MODE_OPTS = [
  { key: 'real', label: 'Real Trade' },
  { key: 'paper', label: 'Paper (Practice)' },
];

const EXCHANGES = ['NSE', 'BSE', 'NFO', 'BFO', 'MCX'].map((v) => ({ label: v, value: v }));
const SEGMENTS = ['Equity', 'Options', 'Futures', 'Commodity', 'Currency'].map((v) => ({ label: v, value: v }));
const TRADE_TYPES = ['Intraday', 'Swing', 'Delivery', 'BTST', 'Positional', 'Scalping'].map((v) => ({ label: v, value: v }));
const EMOTIONS = ['Disciplined', 'Confident', 'Neutral', 'FOMO', 'Revenge', 'Fearful', 'Greedy'].map((v) => ({ label: v, value: v }));

const DEFAULT_STRATEGIES = [
  'Breakout',
  'Support / Resistance',
  'Moving Average',
  'VWAP / ORB',
  'Price Action',
  'Option Buying',
  'Option Selling',
  'Pullback / Retest',
];

const DEFAULT_BROKERS = ['Zerodha', 'Groww', 'Angel One', 'Upstox', 'Dhan', 'ICICI Direct'];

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

export default function TradeFormModal({
  visible,
  editing,
  defaultIsPaper = false,
  strategyMasters = [],
  brokerMasters = [],
  onAddStrategy,
  onAddBroker,
  onSave,
  onClose,
  onWarn,
  saving,
}) {
  const { colors: palette } = useThemeMode();
  const [symbol, setSymbol] = useState('');
  const [exchange, setExchange] = useState('NSE');
  const [segment, setSegment] = useState('Equity');
  const [tradeType, setTradeType] = useState('Intraday');
  const [direction, setDirection] = useState('BUY');
  const [status, setStatus] = useState('Closed');
  const [isPaper, setIsPaper] = useState(defaultIsPaper);
  const [quantity, setQuantity] = useState('');
  const [entryPrice, setEntryPrice] = useState('');
  const [exitPrice, setExitPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [brokerage, setBrokerage] = useState('');
  const [entryDate, setEntryDate] = useState(todayIso());
  const [exitDate, setExitDate] = useState(todayIso());
  const [strategy, setStrategy] = useState('');
  const [broker, setBroker] = useState('');
  const [emotion, setEmotion] = useState('Disciplined');
  const [mistake, setMistake] = useState('');
  const [setupNotes, setSetupNotes] = useState('');

  useEffect(() => {
    if (!visible) return;
    if (editing) {
      setSymbol(editing.symbol || '');
      setExchange(editing.exchange || 'NSE');
      setSegment(editing.segment || 'Equity');
      setTradeType(editing.tradeType || 'Intraday');
      setDirection(editing.direction || 'BUY');
      setStatus(editing.status || 'Open');
      setIsPaper(Boolean(editing.isPaper));
      setQuantity(String(editing.quantity || ''));
      setEntryPrice(String(editing.entryPrice ?? ''));
      setExitPrice(editing.exitPrice ? String(editing.exitPrice) : '');
      setStopLoss(editing.stopLoss ? String(editing.stopLoss) : '');
      setTargetPrice(editing.targetPrice ? String(editing.targetPrice) : '');
      setBrokerage(editing.brokerage ? String(editing.brokerage) : '');
      setEntryDate(editing.entryDate || todayIso());
      setExitDate(editing.exitDate || editing.entryDate || todayIso());
      setStrategy(editing.strategy || '');
      setBroker(editing.broker || '');
      setEmotion(editing.emotion || 'Disciplined');
      setMistake(editing.mistake || '');
      setSetupNotes(editing.setupNotes || '');
    } else {
      setSymbol('');
      setExchange('NSE');
      setSegment('Equity');
      setTradeType('Intraday');
      setDirection('BUY');
      setStatus('Closed');
      setIsPaper(Boolean(defaultIsPaper));
      setQuantity('');
      setEntryPrice('');
      setExitPrice('');
      setStopLoss('');
      setTargetPrice('');
      setBrokerage('');
      setEntryDate(todayIso());
      setExitDate(todayIso());
      setStrategy('');
      setBroker('');
      setEmotion('Disciplined');
      setMistake('');
      setSetupNotes('');
    }
  }, [visible, editing]);

  const strategyOptions = useMemo(() => {
    const s = new Set(DEFAULT_STRATEGIES);
    (strategyMasters || []).forEach((m) => m?.name && s.add(m.name));
    return Array.from(s).map((v) => ({ label: v, value: v }));
  }, [strategyMasters]);

  const brokerOptions = useMemo(() => {
    const s = new Set(DEFAULT_BROKERS);
    (brokerMasters || []).forEach((m) => m?.name && s.add(m.name));
    return Array.from(s).map((v) => ({ label: v, value: v }));
  }, [brokerMasters]);

  const preview = useMemo(() => {
    const q = Number(quantity) || 0;
    const en = Number(entryPrice) || 0;
    const ex = Number(exitPrice) || 0;
    const ch = Number(brokerage) || 0;
    const sl = Number(stopLoss) || 0;
    const tg = Number(targetPrice) || 0;
    const invested = q * en;
    const gross = status === 'Closed' && q > 0 && en > 0 && ex > 0
      ? (direction === 'BUY' ? ex - en : en - ex) * q
      : 0;
    const net = status === 'Closed' && q > 0 && ex > 0 ? gross - ch : 0;
    let rr = 0;
    if (sl > 0 && tg > 0 && en > 0) {
      const risk = Math.abs(en - sl);
      const reward = Math.abs(tg - en);
      if (risk > 0) rr = +(reward / risk).toFixed(2);
    }
    return { invested, net, rr };
  }, [quantity, entryPrice, exitPrice, brokerage, stopLoss, targetPrice, status, direction]);

  const handleSubmit = () => {
    if (!symbol.trim()) {
      onWarn?.('Symbol Required', 'Enter a stock or F&O contract symbol (e.g. RELIANCE, NIFTY 24500 CE).');
      return;
    }
    if ((Number(quantity) || 0) <= 0) {
      onWarn?.('Quantity Required', 'Enter a valid quantity greater than 0.');
      return;
    }
    if (status === 'Closed' && exitPrice === '') {
      onWarn?.('Exit Price Required', 'Enter an exit price or switch status to Open Position.');
      return;
    }

    onSave({
      symbol: symbol.trim().toUpperCase(),
      exchange,
      segment,
      tradeType,
      direction,
      status,
      isPaper,
      quantity: Number(quantity) || 0,
      entryPrice: Number(entryPrice) || 0,
      exitPrice: status === 'Closed' ? Number(exitPrice) || 0 : 0,
      stopLoss: Number(stopLoss) || 0,
      targetPrice: Number(targetPrice) || 0,
      brokerage: Number(brokerage) || 0,
      entryDate: toIsoDate(entryDate),
      exitDate: status === 'Closed' ? toIsoDate(exitDate || entryDate) : '',
      strategy: strategy.trim(),
      broker: broker.trim(),
      emotion,
      mistake: mistake.trim(),
      setupNotes: setupNotes.trim(),
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
          <View style={styles.header}>
            <AppText variant="h2">{editing ? 'Edit Trade' : 'Log New Trade'}</AppText>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={styles.modeInlineRow}>
              <AppText variant="caption" style={{ color: palette.textMuted, fontWeight: '600' }}>Mode</AppText>
              <View style={[styles.modePillWrap, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                {TRADE_MODE_OPTS.map((m) => {
                  const active = (isPaper ? 'paper' : 'real') === m.key;
                  const isP = m.key === 'paper';
                  return (
                    <Pressable
                      key={m.key}
                      onPress={() => setIsPaper(isP)}
                      style={[
                        styles.modeChip,
                        active && { backgroundColor: isP ? palette.accentPurple : palette.success },
                      ]}
                    >
                      <AppText
                        variant="caption"
                        style={{ color: active ? '#FFFFFF' : palette.textMuted, fontWeight: '700', fontSize: 11.5 }}
                      >
                        {isP ? 'Paper' : 'Real'}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Input
              label="Stock / Contract Symbol"
              value={symbol}
              onChangeText={(t) => setSymbol(t.toUpperCase())}
              autoCapitalize="characters"
              placeholder="e.g. RELIANCE, TCS, NIFTY 24500 CE"
            />

            <AppText variant="caption" style={[styles.label, { color: palette.textMuted }]}>Direction</AppText>
            <View style={{ marginBottom: 12 }}>
              <SegmentPills options={DIRECTION_OPTS} active={direction} onChange={setDirection} />
            </View>

            <View style={styles.row2}>
              <Dropdown label="Exchange" value={exchange} options={EXCHANGES} onChange={setExchange} containerStyle={{ flex: 1 }} />
              <Dropdown label="Segment" value={segment} options={SEGMENTS} onChange={setSegment} containerStyle={{ flex: 1 }} />
            </View>

            <Dropdown label="Trade Type" value={tradeType} options={TRADE_TYPES} onChange={setTradeType} />

            <AppText variant="caption" style={[styles.label, { color: palette.textMuted }]}>Status</AppText>
            <View style={{ marginBottom: 12 }}>
              <SegmentPills options={STATUS_OPTS} active={status} onChange={setStatus} />
            </View>

            <View style={styles.row2}>
              <Input label="Quantity / Lots" value={quantity} onChangeText={setQuantity} keyboardType="numeric" placeholder="e.g. 50" containerStyle={{ flex: 1 }} />
              <Input label="Entry Price (₹)" value={entryPrice} onChangeText={setEntryPrice} keyboardType="numeric" placeholder="0.00" containerStyle={{ flex: 1 }} />
            </View>

            {status === 'Closed' ? (
              <View style={styles.row2}>
                <Input label="Exit Price (₹)" value={exitPrice} onChangeText={setExitPrice} keyboardType="numeric" placeholder="0.00" containerStyle={{ flex: 1 }} />
                <Input label="Charges / STT (₹)" value={brokerage} onChangeText={setBrokerage} keyboardType="numeric" placeholder="0.00" containerStyle={{ flex: 1 }} />
              </View>
            ) : (
              <Input label="Brokerage / Charges (₹)" value={brokerage} onChangeText={setBrokerage} keyboardType="numeric" placeholder="0.00" />
            )}

            {/* Live P&L / Invested Preview */}
            {preview.invested > 0 ? (
              <View style={[styles.previewBox, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
                <View>
                  <AppText variant="caption" style={{ color: palette.textMuted }}>Invested</AppText>
                  <AppText style={{ color: palette.text, fontWeight: '700', fontSize: 13.5 }}>
                    {formatINR(preview.invested)}
                  </AppText>
                </View>
                {status === 'Closed' && exitPrice ? (
                  <View style={{ alignItems: 'center' }}>
                    <AppText variant="caption" style={{ color: palette.textMuted }}>Est. Net P&L</AppText>
                    <AppText
                      style={{
                        fontWeight: '800',
                        fontSize: 14,
                        color: preview.net >= 0 ? palette.success : palette.danger,
                      }}
                    >
                      {preview.net >= 0 ? '+' : ''}{formatINR(preview.net)}
                    </AppText>
                  </View>
                ) : null}
                {preview.rr > 0 ? (
                  <View style={{ alignItems: 'flex-end' }}>
                    <AppText variant="caption" style={{ color: palette.textMuted }}>Risk:Reward</AppText>
                    <AppText style={{ color: palette.accentTeal, fontWeight: '700', fontSize: 13.5 }}>
                      1:{preview.rr}
                    </AppText>
                  </View>
                ) : null}
              </View>
            ) : null}

            <View style={styles.row2}>
              <Input label="Stop Loss (₹)" value={stopLoss} onChangeText={setStopLoss} keyboardType="numeric" placeholder="Optional" containerStyle={{ flex: 1 }} />
              <Input label="Target Price (₹)" value={targetPrice} onChangeText={setTargetPrice} keyboardType="numeric" placeholder="Optional" containerStyle={{ flex: 1 }} />
            </View>

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <DatePicker label="Entry Date" value={entryDate} onChange={(val) => setEntryDate(toIsoDate(val))} />
              </View>
              {status === 'Closed' ? (
                <View style={{ flex: 1 }}>
                  <DatePicker label="Exit Date" value={exitDate} onChange={(val) => setExitDate(toIsoDate(val))} />
                </View>
              ) : null}
            </View>

            <Dropdown
              label="Strategy"
              value={strategy}
              options={strategyOptions}
              onChange={setStrategy}
              placeholder="Select or add strategy"
              searchable
              addLabel="+ Add Strategy"
              onAddNew={async (n) => {
                await onAddStrategy?.(n);
                setStrategy(n);
              }}
            />

            <Dropdown
              label="Broker"
              value={broker}
              options={brokerOptions}
              onChange={setBroker}
              placeholder="Select or add broker"
              searchable
              addLabel="+ Add Broker"
              onAddNew={async (n) => {
                await onAddBroker?.(n);
                setBroker(n);
              }}
            />

            <Dropdown label="Emotion / Mindset" value={emotion} options={EMOTIONS} onChange={setEmotion} />

            <Input
              label="Mistake (If Any)"
              value={mistake}
              onChangeText={setMistake}
              placeholder="e.g. Early exit, No SL, Overtrading"
            />

            <Input
              label="Setup Notes / Review"
              value={setupNotes}
              onChangeText={setSetupNotes}
              placeholder="Chart pattern, reason for entry/exit, lesson learned..."
              multiline
              numberOfLines={3}
              style={{ minHeight: 72, textAlignVertical: 'top' }}
            />

            <View style={styles.actions}>
              <Button title="Cancel" variant="secondary" onPress={onClose} />
              <Button
                title={editing ? 'Update Trade' : 'Save Trade'}
                onPress={handleSubmit}
                loading={saving}
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
    maxHeight: '92%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  label: {
    fontWeight: '600',
    marginBottom: 6,
  },
  modeInlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modePillWrap: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 999,
    padding: 3,
    gap: 2,
  },
  modeChip: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
  },
  row2: {
    flexDirection: 'row',
    gap: 10,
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
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
    marginBottom: 12,
  },
});
