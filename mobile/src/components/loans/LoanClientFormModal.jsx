import React, { useState, useEffect, useMemo } from 'react';
import {
  Modal,
  View,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Input, Button, Dropdown, DatePicker, SegmentPills } from '../common';
import useFetch from '../../hooks/useFetch';
import { getPaymentModes, createPaymentMode } from '../../services/paymentModeService';
import { useThemeMode } from '../../context/ThemeContext';
import { colors, radius } from '../../theme';

const RATE_TYPES = [
  { label: 'Monthly (% per month)', value: 'monthly' },
  { label: 'Yearly (% per year)', value: 'yearly' },
];

const STATUS_OPTIONS = [
  { key: 'Active', label: 'Active' },
  { key: 'Settled', label: 'Settled' },
];

export default function LoanClientFormModal({ visible, client, onClose, onSubmit, saving, apiError }) {
  const { colors: palette } = useThemeMode();
  const { data: modesData, reload: reloadModes } = useFetch(getPaymentModes, [visible]);
  const modeOptions = useMemo(() => (modesData || []).map((m) => m.name), [modesData]);

  const [clientName, setClientName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [principalGiven, setPrincipalGiven] = useState('');
  const [interestRate, setInterestRate] = useState('2');
  const [rateType, setRateType] = useState('monthly');
  const [startDate, setStartDate] = useState(new Date());
  const [dueDate, setDueDate] = useState(null);
  const [paymentMode, setPaymentMode] = useState('');
  const [status, setStatus] = useState('Active');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setErrors({});
    if (client) {
      setClientName(client.clientName || '');
      setMobile(client.mobile || '');
      setAddress(client.address || '');
      setPrincipalGiven(String(client.totalPrincipalGiven ?? client.principalGiven ?? ''));
      setInterestRate(String(client.interestRate ?? 2));
      setRateType(client.rateType || 'monthly');
      setStartDate(client.startDate ? new Date(client.startDate) : new Date());
      setDueDate(client.dueDate ? new Date(client.dueDate) : null);
      setStatus(client.status || 'Active');
      setPaymentMode(modeOptions[0] || '');
      setNotes(client.notes || '');
    } else {
      setClientName('');
      setMobile('');
      setAddress('');
      setPrincipalGiven('');
      setInterestRate('2');
      setRateType('monthly');
      setStartDate(new Date());
      setDueDate(null);
      setStatus('Active');
      setPaymentMode(modeOptions[0] || '');
      setNotes('');
    }
  }, [client, visible]); // eslint-disable-line

  useEffect(() => {
    if (!paymentMode && modeOptions.length > 0) {
      setPaymentMode(modeOptions[0]);
    }
  }, [modeOptions, paymentMode]);

  const handleSave = () => {
    const nextErrors = {};
    if (!clientName.trim()) nextErrors.clientName = 'Client name is required';
    const principalNum = Number(principalGiven);
    if (!principalNum || principalNum <= 0) {
      nextErrors.principalGiven = 'Enter a valid amount greater than 0';
    }
    const rateNum = Number(interestRate);
    if (interestRate === '' || Number.isNaN(rateNum) || rateNum < 0) {
      nextErrors.interestRate = 'Enter a valid interest rate';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSubmit({
      clientName: clientName.trim(),
      mobile: mobile.trim(),
      address: address.trim(),
      principalGiven: principalNum,
      interestRate: rateNum,
      rateType,
      startDate: startDate instanceof Date ? startDate.toISOString() : startDate,
      dueDate: dueDate ? (dueDate instanceof Date ? dueDate.toISOString() : dueDate) : null,
      status,
      paymentMode: paymentMode || 'Cash',
      notes: notes.trim(),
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
            <AppText variant="h2">{client ? 'Edit Lending Client' : 'Add Lending Client'}</AppText>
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

            <Input
              label="Client Name *"
              value={clientName}
              onChangeText={(t) => {
                setClientName(t);
                if (errors.clientName) setErrors((e) => ({ ...e, clientName: null }));
              }}
              error={errors.clientName}
              placeholder="E.g. Rajesh Sharma"
            />

            <View style={styles.row}>
              <Input
                label="Mobile Number"
                value={mobile}
                onChangeText={setMobile}
                placeholder="9876543210"
                keyboardType="phone-pad"
                containerStyle={{ flex: 1 }}
              />
              <Input
                label="City / Address"
                value={address}
                onChangeText={setAddress}
                placeholder="Optional"
                containerStyle={{ flex: 1 }}
              />
            </View>

            <Input
              label="Principal Amount Given (INR) *"
              value={principalGiven}
              onChangeText={(t) => {
                setPrincipalGiven(t);
                if (errors.principalGiven) setErrors((e) => ({ ...e, principalGiven: null }));
              }}
              error={errors.principalGiven}
              placeholder="50000"
              keyboardType="decimal-pad"
            />

            <View style={styles.row}>
              <Input
                label="Interest Rate (%) *"
                value={interestRate}
                onChangeText={(t) => {
                  setInterestRate(t);
                  if (errors.interestRate) setErrors((e) => ({ ...e, interestRate: null }));
                }}
                error={errors.interestRate}
                placeholder="2"
                keyboardType="decimal-pad"
                containerStyle={{ flex: 1 }}
              />
              <Dropdown
                label="Rate Type"
                value={rateType}
                options={RATE_TYPES}
                onChange={setRateType}
                containerStyle={{ flex: 1 }}
              />
            </View>

            <View style={styles.row}>
              <DatePicker
                label="Start Date"
                value={startDate}
                onChange={setStartDate}
                containerStyle={{ flex: 1 }}
              />
              <DatePicker
                label="Due Date (Optional)"
                value={dueDate}
                onChange={setDueDate}
                placeholder="Select due date"
                containerStyle={{ flex: 1 }}
              />
            </View>

            {!client ? (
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
            ) : (
              <View style={{ marginBottom: 12 }}>
                <AppText variant="caption" style={styles.fieldLabel}>Loan Status</AppText>
                <SegmentPills options={STATUS_OPTIONS} active={status} onChange={setStatus} />
              </View>
            )}

            <Input
              label="Notes / Agreement Details"
              value={notes}
              onChangeText={setNotes}
              placeholder="Optional terms or collateral note..."
              multiline
              numberOfLines={2}
              style={{ minHeight: 64, textAlignVertical: 'top' }}
            />

            <View style={styles.actions}>
              <Button title="Cancel" variant="secondary" onPress={onClose} />
              <Button
                title={client ? 'Update Client' : 'Add Client'}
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
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  fieldLabel: {
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    marginBottom: 12,
  },
});
