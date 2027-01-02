import React, { useState, useEffect } from 'react';
import { Modal, View, Pressable, ScrollView, KeyboardAvoidingView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Input, Button, SegmentPills } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrencyExact, formatDate } from '../../utils/format';
import { radius } from '../../theme';

const SAVINGS_PRESETS = [500, 1000, 5000, 10000];
const NUMERIC_PRESETS = [1, 5, 10, 25];
const MILESTONE_PRESETS = [25, 50, 75, 100];

export default function ContributeModal({ visible, goal, onClose, onSubmit, saving }) {
  const { colors: palette } = useThemeMode();
  const [mode, setMode] = useState('add');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (visible) {
      setMode('add');
      setAmount('');
      setNote('');
    }
  }, [visible]);

  if (!goal) return null;

  const goalType = goal.goalType || 'savings';
  const isSavings = goalType === 'savings';
  const isMilestone = goalType === 'milestone';
  const unit = goal.unit && goal.unit !== 'INR' ? goal.unit : '';

  const modes = isSavings
    ? [
        { key: 'add', label: 'Deposit' },
        { key: 'reduce', label: 'Withdraw' },
      ]
    : [
        { key: 'add', label: 'Add Progress' },
        { key: 'reduce', label: 'Reduce' },
      ];

  const handleApply = () => {
    const num = Number(amount);
    if (isMilestone) {
      onSubmit({ setProgress: Math.min(100, Math.max(0, num)), note: note.trim() });
      return;
    }
    const signed = mode === 'reduce' ? -Math.abs(num) : Math.abs(num);
    onSubmit({ amount: signed, note: note.trim() });
  };

  const progressText = isSavings
    ? `${formatCurrencyExact(goal.savedAmount)} / ${formatCurrencyExact(goal.targetAmount)}`
    : isMilestone
      ? `${Math.min(100, Math.round(goal.savedAmount || 0))}% completed`
      : `${goal.savedAmount || 0} / ${goal.targetAmount || 0} ${unit}`;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <AppText variant="h2" style={{ color: palette.text }} numberOfLines={1}>
                {goal.title}
              </AppText>
              <AppText variant="caption" style={{ color: palette.textMuted }}>
                Progress: {progressText}
              </AppText>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {!isMilestone ? (
              <View style={{ marginBottom: 14 }}>
                <SegmentPills options={modes} active={mode} onChange={setMode} />
              </View>
            ) : null}

            <View style={styles.presetRow}>
              {isMilestone
                ? MILESTONE_PRESETS.map((val) => (
                    <Pressable
                      key={val}
                      onPress={() => setAmount(String(val))}
                      style={[styles.presetChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
                    >
                      <AppText variant="caption" style={{ color: palette.primary, fontWeight: '700' }}>
                        {val}%
                      </AppText>
                    </Pressable>
                  ))
                : isSavings
                  ? SAVINGS_PRESETS.map((val) => (
                      <Pressable
                        key={val}
                        onPress={() => setAmount(String(val))}
                        style={[styles.presetChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
                      >
                        <AppText variant="caption" style={{ color: palette.primary, fontWeight: '700' }}>
                          {mode === 'reduce' ? '-' : '+'}₹{val.toLocaleString('en-IN')}
                        </AppText>
                      </Pressable>
                    ))
                  : NUMERIC_PRESETS.map((val) => (
                      <Pressable
                        key={val}
                        onPress={() => setAmount(String(val))}
                        style={[styles.presetChip, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
                      >
                        <AppText variant="caption" style={{ color: palette.primary, fontWeight: '700' }}>
                          {mode === 'reduce' ? '-' : '+'}{val} {unit}
                        </AppText>
                      </Pressable>
                    ))}
            </View>

            <Input
              label={
                isMilestone
                  ? 'Set Progress (%)'
                  : isSavings
                    ? 'Amount (INR)'
                    : `Value (${unit || 'units'})`
              }
              value={amount}
              onChangeText={setAmount}
              placeholder={isMilestone ? '0 - 100' : '0'}
              keyboardType="decimal-pad"
            />

            <Input
              label="Note (Optional)"
              value={note}
              onChangeText={setNote}
              placeholder={isSavings ? 'E.g. Monthly saving' : 'E.g. Completed milestone step'}
            />

            <View style={styles.actions}>
              <Button title="Cancel" variant="secondary" onPress={onClose} />
              <Button
                title={
                  isMilestone
                    ? Number(amount) >= 100 ? 'Mark Complete' : 'Update Progress'
                    : mode === 'reduce'
                      ? isSavings ? 'Withdraw' : 'Reduce'
                      : isSavings ? 'Add Funds' : 'Add Progress'
                }
                variant={mode === 'reduce' && !isMilestone ? 'danger' : 'primary'}
                onPress={handleApply}
                loading={saving}
                style={{ flex: 1 }}
              />
            </View>

            {goal.contributions?.length > 0 ? (
              <View style={[styles.historyBox, { borderTopColor: palette.border }]}>
                <AppText variant="caption" style={[styles.historyTitle, { color: palette.textMuted }]}>
                  Recent Activity
                </AppText>
                {goal.contributions.slice(0, 5).map((c, i) => (
                  <View key={c._id || i} style={[styles.historyRow, { borderBottomColor: palette.surfaceAlt }]}>
                    <View>
                      <AppText style={[styles.historyNote, { color: palette.text }]}>
                        {c.note || 'Progress update'}
                      </AppText>
                      <AppText variant="caption" style={{ color: palette.textMuted }}>
                        {formatDate(c.date)}
                      </AppText>
                    </View>
                    <AppText
                      style={[
                        styles.historyAmt,
                        { color: c.amount >= 0 ? palette.success : palette.danger },
                      ]}
                    >
                      {c.amount >= 0 ? '+' : '-'}
                      {isSavings
                        ? formatCurrencyExact(Math.abs(c.amount))
                        : `${Math.abs(c.amount)}${isMilestone ? '%' : ` ${unit}`}`}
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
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
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    marginBottom: 16,
  },
  historyBox: {
    borderTopWidth: 1,
    paddingTop: 14,
  },
  historyTitle: {
    fontWeight: '700',
    marginBottom: 10,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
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
