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
import { AppText, Input, Button, Dropdown, DatePicker, SegmentPills, AlertDialog } from '../common';
import useFetch from '../../hooks/useFetch';
import { getPaymentModes, createPaymentMode } from '../../services/paymentModeService';
import { formatCurrencyExact, formatDate } from '../../utils/format';
import { colors, radius } from '../../theme';

const ENTRY_TYPES = [
  { key: 'interest_received', label: 'Interest' },
  { key: 'principal_received', label: 'Principal' },
  { key: 'principal_given', label: 'Give More' },
];

const ENTRY_META = {
  interest_received: { label: 'Interest Received', color: colors.success, prefix: '+' },
  principal_received: { label: 'Principal Returned', color: colors.accentTeal, prefix: '-' },
  principal_given: { label: 'Money Given', color: colors.accentOrange, prefix: '+' },
};

export default function LoanLedgerModal({
  visible,
  client,
  onClose,
  onAddEntry,
  onDeleteEntry,
  saving,
  apiError,
}) {
  const { data: modesData, reload: reloadModes } = useFetch(getPaymentModes, [visible]);
  const modeOptions = useMemo(() => (modesData || []).map((m) => m.name), [modesData]);

  const [entryType, setEntryType] = useState('interest_received');
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('');
  const [date, setDate] = useState(new Date());
  const [note, setNote] = useState('');
  const [recordTransaction, setRecordTransaction] = useState(true);
  const [amountError, setAmountError] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  useEffect(() => {
    if (visible) {
      setEntryType('interest_received');
      setAmount('');
      setAmountError('');
      setPaymentMode(modeOptions[0] || '');
      setDate(new Date());
      setNote('');
      setRecordTransaction(true);
      setDeleteTargetId(null);
    }
  }, [visible]); // eslint-disable-line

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

  const handleSubmit = async () => {
    const num = Number(amount);
    if (!num || num <= 0) {
      setAmountError('Enter a valid amount greater than 0');
      return;
    }
    setAmountError('');
    const ok = await onAddEntry({
      entryType,
      amount: num,
      paymentMode: paymentMode || 'Cash',
      date: date instanceof Date ? date.toISOString() : date,
      note: note.trim(),
      recordTransaction,
    });
    if (ok) {
      setAmount('');
      setNote('');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <AppText variant="h2" numberOfLines={1}>{client.clientName} — Ledger</AppText>
              <AppText variant="caption">
                Pending Principal: {formatCurrencyExact(client.pendingPrincipal)} • Pending Interest: {formatCurrencyExact(client.pendingInterest)}
              </AppText>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={colors.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {apiError ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={18} color={colors.danger} />
                <AppText variant="caption" style={styles.errorBannerText}>{apiError}</AppText>
              </View>
            ) : null}

            <View style={styles.entryCard}>
              <AppText variant="caption" style={styles.sectionTitle}>RECORD LEDGER ENTRY</AppText>

              <View style={{ marginBottom: 12 }}>
                <SegmentPills options={ENTRY_TYPES} active={entryType} onChange={setEntryType} />
              </View>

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

              <View style={styles.row}>
                <Input
                  label="Amount (INR) *"
                  value={amount}
                  onChangeText={(t) => {
                    setAmount(t);
                    if (amountError) setAmountError('');
                  }}
                  error={amountError}
                  placeholder={String(client.monthlyInterestAmount || '0.00')}
                  keyboardType="decimal-pad"
                  containerStyle={{ flex: 1 }}
                />
                <DatePicker
                  label="Date"
                  value={date}
                  onChange={setDate}
                  containerStyle={{ flex: 1 }}
                />
              </View>

              <Dropdown
                label="Payment Mode"
                value={paymentMode}
                options={modeOptions}
                onChange={setPaymentMode}
                placeholder="Select payment mode"
                searchable
                addLabel="+ Add Payment Mode"
                onAddNew={async (newName) => {
                  const created = await createPaymentMode({ name: newName, modeType: 'Cash' });
                  await reloadModes();
                  setPaymentMode(created.name);
                }}
              />

              <Input
                label="Note (Optional)"
                value={note}
                onChangeText={setNote}
                placeholder="E.g. Half principal returned / Interest received"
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

              <Button
                title="Save Entry"
                icon="checkmark-circle-outline"
                onPress={handleSubmit}
                loading={saving}
              />
            </View>

            <AppText variant="h2" style={{ fontSize: 16, marginBottom: 10 }}>
              Ledger History ({client.ledger?.length || 0})
            </AppText>

            {(client.ledger || []).length === 0 ? (
              <AppText variant="caption" style={{ textAlign: 'center', paddingVertical: 20 }}>
                No ledger entries yet.
              </AppText>
            ) : (
              client.ledger.map((entry) => {
                const meta = ENTRY_META[entry.entryType] || ENTRY_META.interest_received;
                return (
                  <View key={entry._id} style={styles.ledgerRow}>
                    <View style={{ flex: 1, marginRight: 8 }}>
                      <AppText style={[styles.ledgerType, { color: meta.color }]}>
                        {meta.label}
                      </AppText>
                      <AppText variant="caption">
                        {formatDate(entry.date)} • {entry.paymentMode || 'Cash'}
                      </AppText>
                      {entry.note ? (
                        <AppText variant="caption" numberOfLines={2}>{entry.note}</AppText>
                      ) : null}
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 4 }}>
                      <AppText style={[styles.ledgerAmt, { color: meta.color }]}>
                        {meta.prefix}{formatCurrencyExact(entry.amount)}
                      </AppText>
                      <Pressable onPress={() => setDeleteTargetId(entry._id)} hitSlop={8}>
                        <Ionicons name="trash-outline" size={16} color={colors.danger} />
                      </Pressable>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>

      <AlertDialog
        visible={Boolean(deleteTargetId)}
        type="danger"
        title="Delete Ledger Entry"
        message="Remove this entry from the client ledger?"
        cancelText="Cancel"
        confirmText="Delete"
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={async () => {
          const entryId = deleteTargetId;
          setDeleteTargetId(null);
          await onDeleteEntry(client._id, entryId);
        }}
      />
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
  entryCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 18,
  },
  sectionTitle: {
    color: colors.primary,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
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
  ledgerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 8,
  },
  ledgerType: {
    fontSize: 13.5,
    fontWeight: '700',
    marginBottom: 2,
  },
  ledgerAmt: {
    fontSize: 14.5,
    fontWeight: '700',
  },
});
