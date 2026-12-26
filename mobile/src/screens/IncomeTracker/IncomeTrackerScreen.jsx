import React, { useState, useMemo } from 'react';
import {
  View,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import ScreenContainer from '../../components/layout/ScreenContainer';
import {
  Header,
  AppText,
  Input,
  Button,
  Dropdown,
  DatePicker,
  AlertDialog,
  Loader,
  FadeSlideIn,
} from '../../components/common';
import useFetch from '../../hooks/useFetch';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
import {
  getTransactions,
  getIncomeSummary,
  addTransaction,
  updateTransaction,
  deleteTransaction,
} from '../../services/transactionService';
import { getCategories, createCategory } from '../../services/categoryService';
import { getPaymentModes, createPaymentMode } from '../../services/paymentModeService';
import { formatCurrencyExact, formatDate } from '../../utils/format';
import { colors, radius } from '../../theme';

export default function IncomeTrackerScreen({ navigation }) {
  const listRef = useScrollToTop();
  const { colors: palette } = useThemeMode();
  const txns = useFetch(() => getTransactions({ type: 'income', limit: 100 }));
  const summary = useFetch(getIncomeSummary);
  const cats = useFetch(() => getCategories({ type: 'income' }));
  const modes = useFetch(getPaymentModes);

  const categoryOptions = useMemo(() => (cats.data || []).map((c) => c.name), [cats.data]);
  const accountOptions = useMemo(() => (modes.data || []).map((m) => m.name), [modes.data]);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [receivedIn, setReceivedIn] = useState('');
  const [creditedDate, setCreditedDate] = useState(new Date());
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const refreshAll = () => {
    txns.reload();
    summary.reload();
    cats.reload();
    modes.reload();
  };

  const openCreate = () => {
    setEditingId(null);
    setAmount('');
    setCategory(categoryOptions[0] || '');
    setReceivedIn(accountOptions[0] || '');
    setCreditedDate(new Date());
    setNote('');
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setAmount(String(item.amount));
    setCategory(item.category || 'Salary');
    setReceivedIn(item.receivedIn || 'Card');
    setCreditedDate(item.date ? new Date(item.date) : new Date());
    setNote(item.note || '');
    setModalVisible(true);
  };

  const handleSave = async () => {
    const num = Number(amount);
    if (!num || num <= 0) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Valid Amount Required',
        message: 'Please enter an income amount greater than 0.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        type: 'income',
        title: category,
        amount: num,
        category,
        receivedIn,
        date: (creditedDate instanceof Date ? creditedDate : new Date(creditedDate)).toISOString(),
        note: note.trim(),
      };
      if (editingId) {
        await updateTransaction(editingId, payload);
      } else {
        await addTransaction(payload);
      }
      setModalVisible(false);
      refreshAll();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Save Failed',
        message: e.response?.data?.message || 'Could not save income entry.',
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
      title: 'Delete Income',
      message: `Delete ${item.category} (${formatCurrencyExact(item.amount)})?`,
      cancelText: 'Cancel',
      confirmText: 'Delete',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        await deleteTransaction(item._id);
        refreshAll();
      },
    });
  };

  const records = txns.data || [];
  const stats = summary.data || { totalIncome: 0, thisMonthIncome: 0, totalSalary: 0, count: 0 };

  const listHeader = (
    <View>

      <View style={[styles.totalCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <View style={styles.statTopRow}>
          <AppText variant="caption" style={[styles.statLabel, { color: palette.textMuted }]}>Total Income Logged</AppText>
          <MaterialCommunityIcons name="piggy-bank-outline" size={20} color={palette.success} />
        </View>
        <AppText variant="h1" style={[styles.totalValue, { color: palette.success }]}>
          {formatCurrencyExact(stats.totalIncome)}
        </AppText>
      </View>

      <View style={styles.statRow}>
        <View style={[styles.statCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <AppText variant="caption" style={[styles.statLabel, { color: palette.textMuted }]}>This Month's Earnings</AppText>
          <AppText style={[styles.statValue, { color: palette.text }]}>{formatCurrencyExact(stats.thisMonthIncome)}</AppText>
        </View>
        <View style={[styles.statCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <AppText variant="caption" style={[styles.statLabel, { color: palette.textMuted }]}>Total Salary Credited</AppText>
          <AppText style={[styles.statValue, { color: palette.text }]}>{formatCurrencyExact(stats.totalSalary)}</AppText>
        </View>
      </View>

      <View style={styles.logHeader}>
        <AppText variant="h2">Income Log</AppText>
        <View style={[styles.countBadge, { backgroundColor: palette.surfaceAlt }]}>
          <AppText variant="caption" style={[styles.countText, { color: palette.primary }]}>
            {stats.count || records.length} records
          </AppText>
        </View>
      </View>
    </View>
  );

  return (
    <ScreenContainer>
      <Header
        title="Income Tracker"
        onLeft={navigation.canGoBack() ? () => navigation.goBack() : undefined}
        rightIcon="add-circle-outline"
        onRight={openCreate}
      />

      <FlatList
        ref={listRef}
        data={records}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={listHeader}
        refreshing={txns.loading}
        onRefresh={refreshAll}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          txns.loading ? (
            <Loader text="Loading income records..." />
          ) : (
            <View style={styles.emptyBox}>
              <MaterialCommunityIcons name="piggy-bank-outline" size={42} color={colors.textMuted} />
              <AppText style={styles.emptyTitle}>No income logged yet</AppText>
              <AppText variant="caption">Tap Add Income above to log your first earning</AppText>
            </View>
          )
        }
        renderItem={({ item, index }) => (
          <FadeSlideIn delay={Math.min(index, 8) * 40}>
            <View style={[styles.logCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <View style={styles.logTop}>
              <View style={styles.snWrap}>
                <View style={[styles.snBadge, { backgroundColor: palette.surfaceAlt }]}>
                  <AppText variant="caption" style={[styles.snText, { color: palette.primary }]}>#{index + 1}</AppText>
                </View>
                <AppText variant="caption">{formatDate(item.date)}</AppText>
              </View>
              <AppText style={[styles.amountText, { color: palette.success }]}>+{formatCurrencyExact(item.amount)}</AppText>
            </View>

            <View style={styles.metaRow}>
              <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
                <Ionicons name="pricetag-outline" size={12} color={palette.primary} />
                <AppText variant="caption" style={[styles.pillText, { color: palette.text }]}>{item.category}</AppText>
              </View>
              <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
                <Ionicons name="card-outline" size={12} color={palette.accentTeal} />
                <AppText variant="caption" style={[styles.pillText, { color: palette.text }]}>{item.receivedIn || 'Card'}</AppText>
              </View>
            </View>

            <View style={styles.logBottom}>
              <AppText variant="caption" style={styles.noteText} numberOfLines={2}>
                {item.note || 'No notes added'}
              </AppText>
              <View style={styles.actions}>
                <Pressable onPress={() => openEdit(item)} style={styles.actionBtn}>
                  <Ionicons name="create-outline" size={18} color={colors.textMuted} />
                </Pressable>
                <Pressable onPress={() => handleDelete(item)} style={styles.actionBtn}>
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              </View>
            </View>
            </View>
          </FadeSlideIn>
        )}
      />

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={[styles.modalSheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
            <View style={styles.modalHeader}>
              <AppText variant="h2">{editingId ? 'Edit Income' : 'Add Income'}</AppText>
              <Pressable onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={palette.textMuted} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Input
                label="Amount (INR)"
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                keyboardType="decimal-pad"
              />

              <Dropdown
                label="Category"
                value={category}
                options={categoryOptions}
                onChange={setCategory}
                searchable
                addLabel="+ Add New Income Category"
                onAddNew={async (newName) => {
                  const created = await createCategory({ name: newName, type: 'income' });
                  await cats.reload();
                  setCategory(created.name);
                }}
              />

              <Dropdown
                label="Received In (Account)"
                value={receivedIn}
                options={accountOptions}
                onChange={setReceivedIn}
                searchable
                addLabel="+ Add New Payment Mode"
                onAddNew={async (newName) => {
                  const created = await createPaymentMode({ name: newName, modeType: 'UPI / QR Code' });
                  await modes.reload();
                  setReceivedIn(created.name);
                }}
              />

              <DatePicker
                label="Credited Date"
                value={creditedDate}
                onChange={setCreditedDate}
              />

              <Input
                label="Notes / Comments"
                value={note}
                onChangeText={setNote}
                placeholder="E.g. June month salary slip..."
                multiline
                numberOfLines={3}
                style={{ minHeight: 78, textAlignVertical: 'top' }}
              />

              <View style={styles.modalActions}>
                <Button title="Cancel" variant="secondary" onPress={() => setModalVisible(false)} />
                <Button
                  title={editingId ? 'Save Changes' : 'Add Income'}
                  onPress={handleSave}
                  loading={saving}
                  style={{ flex: 1 }}
                />
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <AlertDialog {...alertState} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  heroBox: {
    marginBottom: 14,
  },
  subtitle: {
    lineHeight: 19,
  },
  totalCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 16,
    marginBottom: 10,
  },
  statTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  statLabel: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  totalValue: {
    color: colors.success,
    fontSize: 28,
  },
  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 6,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  countBadge: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  countText: {
    color: colors.primary,
    fontWeight: '600',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  logCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
  },
  logTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  snWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  snBadge: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  snText: {
    color: colors.primary,
    fontWeight: '700',
  },
  amountText: {
    color: colors.success,
    fontSize: 16,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillText: {
    color: colors.text,
    fontSize: 12,
  },
  logBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noteText: {
    flex: 1,
    marginRight: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    padding: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: colors.border,
    padding: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  fieldLabel: {
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: 6,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  chip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  chipTextActive: {
    color: colors.text,
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    marginBottom: 12,
  },
  cancelBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: 14,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: {
    color: colors.textMuted,
    fontWeight: '600',
  },
});
