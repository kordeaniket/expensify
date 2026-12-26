import React, { useState, useEffect } from 'react';
import { Modal, View, Pressable, ScrollView, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Input, Button, SegmentPills } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrencyExact, formatDate } from '../../utils/format';
import { colors, radius } from '../../theme';

const PRESETS = [500, 1000, 5000, 10000];
const MODES = [
  { key: 'deposit', label: 'Deposit' },
  { key: 'withdraw', label: 'Withdraw' },
];

export default function ContributeModal({ visible, goal, onClose, onSubmit, saving }) {
  const { colors: palette } = useThemeMode();
  const [mode, setMode] = useState('deposit');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (visible) {
      setMode('deposit');
      setAmount('');
      setNote('');
    }
  }, [visible]);

  if (!goal) return null;

  const handleApply = () => {
    const num = Number(amount);
    const signed = mode === 'withdraw' ? -Math.abs(num) : Math.abs(num);
    onSubmit({ amount: signed, note: note.trim() });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <View style={[styles.sheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <AppText variant="h2" numberOfLines={1}>{goal.title}</AppText>
              <AppText variant="caption">
                Saved: {formatCurrencyExact(goal.savedAmount)} / {formatCurrencyExact(goal.targetAmount)}
              </AppText>
            </View>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={{ marginBottom: 14 }}>
              <SegmentPills options={MODES} active={mode} onChange={setMode} />
            </View>

            <View style={styles.presetRow}>
              {PRESETS.map((val) => (
                <Pressable key={val} onPress={() => setAmount(String(val))} style={styles.presetChip}>
                  <AppText variant="caption" style={styles.presetText}>
                    {mode === 'withdraw' ? '-' : '+'}₹{val.toLocaleString('en-IN')}
                  </AppText>
                </Pressable>
              ))}
            </View>

            <Input
              label="Amount (INR)"
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
              keyboardType="decimal-pad"
            />

            <Input
              label="Note (Optional)"
              value={note}
              onChangeText={setNote}
              placeholder="E.g. Monthly SIP transfer"
            />

            <View style={styles.actions}>
              <Button title="Cancel" variant="secondary" onPress={onClose} />
              <Button
                title={mode === 'withdraw' ? 'Withdraw Funds' : 'Add Funds'}
                variant={mode === 'withdraw' ? 'danger' : 'primary'}
                onPress={handleApply}
                loading={saving}
                style={{ flex: 1 }}
              />
            </View>

            {goal.contributions?.length > 0 ? (
              <View style={styles.historyBox}>
                <AppText variant="caption" style={styles.historyTitle}>Recent Activity</AppText>
                {goal.contributions.slice(0, 5).map((c, i) => (
                  <View key={c._id || i} style={styles.historyRow}>
                    <View>
                      <AppText style={styles.historyNote}>{c.note || 'Contribution'}</AppText>
                      <AppText variant="caption">{formatDate(c.date)}</AppText>
                    </View>
                    <AppText style={[styles.historyAmt, { color: c.amount >= 0 ? colors.success : colors.danger }]}>
                      {c.amount >= 0 ? '+' : '-'}{formatCurrencyExact(Math.abs(c.amount))}
                    </AppText>
                  </View>
                ))}
              </View>
            ) : null}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: colors.border,
    padding: 20,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  presetChip: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  presetText: {
    color: colors.primary,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    marginBottom: 16,
  },
  historyBox: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 14,
  },
  historyTitle: {
    color: colors.textMuted,
    fontWeight: '700',
    marginBottom: 10,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceAlt,
  },
  historyNote: {
    fontSize: 13,
    fontWeight: '600',
  },
  historyAmt: {
    fontSize: 14,
    fontWeight: '700',
  },
});
