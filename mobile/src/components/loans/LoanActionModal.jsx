import React, { useState, useEffect, useMemo } from 'react';
import {
  Modal,
  View,
  Pressable,
  ScrollView,
  Switch,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Input, Button, Dropdown, DatePicker } from '../common';
import useFetch from '../../hooks/useFetch';
import { getPaymentModes, createPaymentMode } from '../../services/paymentModeService';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrencyExact } from '../../utils/format';
import { colors, radius } from '../../theme';

const TITLES = {
  interest_received: 'Collect Interest',
  principal_received: 'Collect Principal',
  principal_given: 'Give More Money',
};

export default function LoanActionModal({
  visible,
  client,
  entryType = 'interest_received',
  onClose,
  onSubmit,
  saving,
  apiError,
}) {
  const { colors: palette } = useThemeMode();
  const { data: modesData, reload: reloadModes } = useFetch(getPaymentModes, [visible]);
  const modeOptions = useMemo(() => (modesData || []).map((m) => m.name), [modesData]);

  const [amount, setAmount] = useState('');
  const [interestAmount, setInterestAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('');
  const [date, setDate] = useState(new Date());
  const [note, setNote] = useState('');
  const [recordTransaction, setRecordTransaction] = useState(true);
  const [amountError, setAmountError] = useState('');

  useEffect(() => {
    if (visible) {
      setAmount('');
      setInterestAmount('');
      setAmountError('');
      setPaymentMode(modeOptions[0] || '');
      setDate(new Date());
      setNote('');
      setRecordTransaction(true);
    }
  }, [visible, entryType]); // eslint-disable-line

  useEffect(() => {
    if (!paymentMode && modeOptions.length > 0) {
      setPaymentMode(modeOptions[0]);
    }
  }, [modeOptions, paymentMode]);

  const quickPresets = useMemo(() => {
    if (!client) return [];
    if (entryType === 'principal_received' && client.pendingPrincipal > 0) {
      const half = Math.round(client.pendingPrincipal / 2);
      const quarter = Math.round(client.pendingPrincipal / 4);
      return [
        { label: `25% (₹${quarter.toLocaleString('en-IN')})`, value: quarter },
        { label: `50% Half (₹${half.toLocaleString('en-IN')})`, value: half },
        { label: `Full (₹${client.pendingPrincipal.toLocaleString('en-IN')})`, value: client.pendingPrincipal },
      ];
    }
    if (entryType === 'interest_received') {
      const arr = [];
      if (client.monthlyInterestAmount > 0) {
        arr.push({
          label: `1 Month (₹${client.monthlyInterestAmount.toLocaleString('en-IN')})`,
          value: client.monthlyInterestAmount,
        });
      }
      if (client.pendingInterest > 0 && client.pendingInterest !== client.monthlyInterestAmount) {
        arr.push({
          label: `Pending (₹${client.pendingInterest.toLocaleString('en-IN')})`,
          value: client.pendingInterest,
        });
      }
      return arr;
    }
    return [];
  }, [entryType, client]);

  if (!client) return null;

  const handleSave = async () => {
    const num = Number(amount);
    const intNum = Number(interestAmount) || 0;
    if ((!num || num <= 0) && !(entryType === 'principal_received' && intNum > 0)) {
      setAmountError('Enter a valid amount greater than 0');
      return;
    }
    setAmountError('');
    await onSubmit({
      entryType,
      amount: num || 0,
      interestAmount: entryType === 'principal_received' ? intNum : 0,
      paymentMode: paymentMode || 'Cash',
      date: date instanceof Date ? date.toISOString() : date,
      note: note.trim(),
      recordTransaction,
    });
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
              <AppText variant="h2" numberOfLines={1}>
                {TITLES[entryType] || 'Record Entry'} — {client.clientName}
              </AppText>
              <AppText variant="caption">
                Pending Principal: {formatCurrencyExact(client.pendingPrincipal)} • Pending Interest: {formatCurrencyExact(client.pendingInterest)}
              </AppText>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {apiError ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={18} color={colors.danger} />
                <AppText variant="caption" style={styles.errorBannerText}>{apiError}</AppText>
              </View>
            ) : null}

            {quickPresets.length > 0 ? (
              <View style={styles.presetRow}>
                {quickPresets.map((p) => (
                  <Pressable
                    key={p.label}
                    onPress={() => {
                      setAmount(String(p.value));
                      if (amountError) setAmountError('');
                    }}
                    style={styles.presetChip}
                  >
                    <AppText variant="caption" style={styles.presetText}>{p.label}</AppText>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <Input
              label={
                entryType === 'principal_received'
                  ? 'Principal Amount Collected (INR) *'
                  : entryType === 'principal_given'
                    ? 'Additional Principal Given (INR) *'
                    : 'Interest Amount Collected (INR) *'
              }
              value={amount}
              onChangeText={(t) => {
                setAmount(t);
                if (amountError) setAmountError('');
              }}
              error={amountError}
              placeholder={String(
                entryType === 'interest_received'
                  ? client.monthlyInterestAmount || '0.00'
                  : client.pendingPrincipal || '0.00'
              )}
              keyboardType="decimal-pad"
            />

            {entryType === 'principal_received' ? (
              <Input
                label="Interest Amount Collected (Optional)"
                value={interestAmount}
                onChangeText={setInterestAmount}
                placeholder={`Pending interest: ${client.pendingInterest || 0}`}
                keyboardType="decimal-pad"
              />
            ) : null}

            <View style={styles.row}>
              <Dropdown
                label="Payment Mode"
                value={paymentMode}
                options={modeOptions}
                onChange={setPaymentMode}
                placeholder="Select mode"
                searchable
                addLabel="+ Add Payment Mode"
                onAddNew={async (newName) => {
                  const created = await createPaymentMode({ name: newName, modeType: 'Cash' });
                  await reloadModes();
                  setPaymentMode(created.name);
                }}
                containerStyle={{ flex: 1 }}
              />
              <DatePicker
                label="Date"
                value={date}
                onChange={setDate}
                containerStyle={{ flex: 1 }}
              />
            </View>

            <Input
              label="Note (Optional)"
              value={note}
              onChangeText={setNote}
              placeholder="E.g. Half principal returned + interest"
            />

            <View style={styles.syncRow}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <AppText style={styles.syncTitle}>Add to Transactions</AppText>
                <AppText variant="caption">
                  {entryType === 'principal_given'
                    ? 'Logs as Expense in your main transactions'
                    : 'Logs as Income in your main transactions'}
                </AppText>
              </View>
              <Switch
                value={recordTransaction}
                onValueChange={setRecordTransaction}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.actions}>
              <Button title="Cancel" variant="secondary" onPress={onClose} />
              <Button
                title="Save Entry"
                icon="checkmark-circle-outline"
                onPress={handleSave}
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
    maxHeight: '92%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 92, 92, 0.14)',
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.md,
    padding: 10,
    marginBottom: 12,
  },
  errorBannerText: {
    color: colors.danger,
    flex: 1,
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
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  presetText: {
    color: colors.primary,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  syncTitle: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
});
