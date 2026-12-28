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
import { AppText, Input, Button, DatePicker } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrency as formatINR } from '../../utils/format';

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

export default function CloseTradeModal({ visible, trade, onConfirm, onClose, saving }) {
  const { colors: palette } = useThemeMode();
  const [exitPrice, setExitPrice] = useState('');
  const [exitDate, setExitDate] = useState(todayIso());
  const [brokerage, setBrokerage] = useState('');
  const [mistake, setMistake] = useState('');

  useEffect(() => {
    if (!visible || !trade) return;
    setExitPrice('');
    setExitDate(todayIso());
    setBrokerage(trade.brokerage ? String(trade.brokerage) : '');
    setMistake(trade.mistake || '');
  }, [visible, trade]);

  const previewPnl = useMemo(() => {
    if (!trade) return 0;
    const ex = Number(exitPrice) || 0;
    const ch = Number(brokerage) || 0;
    const gross =
      trade.direction === 'BUY'
        ? (ex - trade.entryPrice) * trade.quantity
        : (trade.entryPrice - ex) * trade.quantity;
    return gross - ch;
  }, [trade, exitPrice, brokerage]);

  if (!trade) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
          <View style={styles.header}>
            <AppText variant="h2">Close {trade.symbol}</AppText>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <AppText variant="caption" style={{ color: palette.textMuted, marginBottom: 12 }}>
              {trade.direction} {trade.quantity} qty @ ₹{trade.entryPrice} ({trade.exchange})
            </AppText>

            <Input
              label="Exit Price (₹)"
              value={exitPrice}
              onChangeText={setExitPrice}
              keyboardType="numeric"
              placeholder="Enter closing price"
            />

            <Input
              label="Total Charges / STT (₹)"
              value={brokerage}
              onChangeText={setBrokerage}
              keyboardType="numeric"
              placeholder="0.00"
            />

            <DatePicker label="Exit Date" value={exitDate} onChange={(val) => setExitDate(toIsoDate(val))} />

            <Input
              label="Mistake / Lesson (Optional)"
              value={mistake}
              onChangeText={setMistake}
              placeholder="e.g. Followed plan, Early exit..."
            />

            {exitPrice !== '' ? (
              <View style={[styles.pnlBox, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
                <AppText variant="caption" style={{ color: palette.textMuted }}>Estimated Net P&L</AppText>
                <AppText
                  style={{
                    fontSize: 19,
                    fontWeight: '800',
                    color: previewPnl >= 0 ? palette.success : palette.danger,
                  }}
                >
                  {previewPnl >= 0 ? '+' : ''}{formatINR(previewPnl)}
                </AppText>
              </View>
            ) : null}

            <View style={styles.actions}>
              <Button title="Cancel" variant="secondary" onPress={onClose} />
              <Button
                title="Close Position"
                onPress={() =>
                  onConfirm({
                    exitPrice: Number(exitPrice) || 0,
                    exitDate: toIsoDate(exitDate),
                    brokerage: Number(brokerage) || 0,
                    mistake: mistake.trim(),
                  })
                }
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
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  pnlBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
});
