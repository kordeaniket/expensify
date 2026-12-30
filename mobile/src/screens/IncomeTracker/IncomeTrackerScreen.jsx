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
import { LinearGradient } from 'expo-linear-gradient';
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
  const { colors: palette, isDark } = useThemeMode();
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
      <LinearGradient
        colors={isDark ? ['#0F2E28', '#171C30'] : ['#ECFDF5', '#FFFFFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.heroCard,
          { borderColor: isDark ? 'rgba(61, 220, 151, 0.25)' : 'rgba(5, 150, 105, 0.2)' },
        ]}
      >
        <View style={styles.statTopRow}>
          <View style={styles.heroTitleRow}>
            <View style={[styles.heroIconPill, { backgroundColor: `${palette.success}22` }]}>
              <MaterialCommunityIcons name="piggy-bank-outline" size={16} color={palette.success} />
            </View>
            <AppText variant="caption" style={[styles.heroLabel, { color: palette.textMuted }]}>
              TOTAL INCOME LOGGED
            </AppText>
          </View>
          <View style={[styles.countBadge, { backgroundColor: `${palette.success}1C` }]}>
            <AppText variant="caption" style={{ color: palette.success, fontWeight: '700', fontSize: 11 }}>
              {stats.count || records.length} records
            </AppText>
          </View>
        </View>

        <AppText variant="h1" style={[styles.totalValue, { color: palette.success }]}>
          {formatCurrencyExact(stats.totalIncome)}
        </AppText>

        <View
          style={[
            styles.heroDivider,
            { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' },
          ]}
        />

        <View style={styles.heroBottomRow}>
          <View style={styles.heroStatCol}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }}>
              This Month
            </AppText>
            <AppText style={[styles.heroStatVal, { color: palette.text }]} numberOfLines={1}>
              {formatCurrencyExact(stats.thisMonthIncome)}
            </AppText>
          </View>
          <View
            style={[
              styles.heroVertSep,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' },
            ]}
          />
          <View style={[styles.heroStatCol, { paddingLeft: 12 }]}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }}>
              Salary Credited
            </AppText>
            <AppText style={[styles.heroStatVal, { color: palette.text }]} numberOfLines={1}>
              {formatCurrencyExact(stats.totalSalary)}
            </AppText>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.logHeader}>
        <AppText style={[styles.logTitle, { color: palette.text }]}>Income Log</AppText>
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

      <View style={{ paddingHorizontal: 16 }}>
        {listHeader}
      </View>

      <FlatList
        ref={listRef}
        data={records}
        keyExtractor={(item) => item._id}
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
          <View
            style={[
              styles.logRow,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
              index === 0 && styles.logRowFirst,
              index === records.length - 1 && styles.logRowLast,
            ]}
          >
            <View style={[styles.rowIcon, { backgroundColor: `${palette.success}18` }]}>
              <Ionicons name="arrow-down-outline" size={16} color={palette.success} />
            </View>

            <View style={styles.rowMid}>
              <AppText style={[styles.rowTitle, { color: palette.text }]} numberOfLines={1}>
                {item.category}
              </AppText>
              <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }} numberOfLines={1}>
                {formatDate(item.date)} • {item.receivedIn || 'Card'}
                {item.note ? ` • ${item.note}` : ''}
              </AppText>
            </View>

            <View style={styles.rowRight}>
              <AppText style={[styles.amountText, { color: palette.success }]}>
                +{formatCurrencyExact(item.amount)}
              </AppText>
              <View style={styles.actions}>
                <Pressable onPress={() => openEdit(item)} hitSlop={6} style={styles.actionBtn}>
                  <Ionicons name="create-outline" size={16} color={palette.textMuted} />
                </Pressable>
                <Pressable onPress={() => handleDelete(item)} hitSlop={6} style={styles.actionBtn}>
                  <Ionicons name="trash-outline" size={16} color={palette.danger} />
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView
          behavior="padding"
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
  heroCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 15,
    marginBottom: 16,
  },
  heroTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroIconPill: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  statTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  totalValue: {
    fontSize: 27,
    fontWeight: '800',
  },
  heroDivider: {
    height: 1,
    marginVertical: 12,
  },
  heroBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroStatCol: {
    flex: 1,
  },
  heroVertSep: {
    width: 1,
    height: 30,
  },
  heroStatVal: {
    fontSize: 14.5,
    fontWeight: '700',
    marginTop: 2,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  logTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  countBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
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
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    gap: 10,
  },
  logRowFirst: {
    borderTopWidth: 1,
    borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md,
  },
  logRowLast: {
    borderBottomLeftRadius: radius.md,
    borderBottomRightRadius: radius.md,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowMid: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  rowRight: {
    alignItems: 'flex-end',
    gap: 3,
  },
  amountText: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    padding: 2,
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
