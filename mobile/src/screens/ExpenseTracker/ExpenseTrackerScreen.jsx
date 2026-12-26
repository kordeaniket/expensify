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
import { Ionicons } from '@expo/vector-icons';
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
  getExpenseSummary,
  addTransaction,
  updateTransaction,
  deleteTransaction,
} from '../../services/transactionService';
import { getCategories, createCategory, updateCategory } from '../../services/categoryService';
import { getPaymentModes, createPaymentMode } from '../../services/paymentModeService';
import { formatCurrencyExact, formatDate } from '../../utils/format';
import { colors, radius } from '../../theme';

export default function ExpenseTrackerScreen({ navigation }) {
  const listRef = useScrollToTop();
  const { colors: palette } = useThemeMode();
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');

  const txns = useFetch(
    () => getTransactions({ type: 'expense', limit: 100, category: filterCat, search }),
    [filterCat, search]
  );
  const summary = useFetch(getExpenseSummary);
  const cats = useFetch(() => getCategories({ type: 'expense' }));
  const modes = useFetch(getPaymentModes);

  const categoryObjects = cats.data || [];

  const categoryOptions = useMemo(() => categoryObjects.map((c) => c.name), [categoryObjects]);
  const paymentModeOptions = useMemo(() => (modes.data || []).map((m) => m.name), [modes.data]);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [paymentMode, setPaymentMode] = useState('');
  const [expenseDate, setExpenseDate] = useState(new Date());
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const subcategoryOptions = useMemo(() => {
    const found = categoryObjects.find((c) => c.name === category);
    return found?.subcategories || [];
  }, [categoryObjects, category]);

  const refreshAll = () => {
    txns.reload();
    summary.reload();
    cats.reload();
    modes.reload();
  };

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setAmount('');
    setCategory(categoryOptions[0] || '');
    setSubcategory('');
    setPaymentMode(paymentModeOptions[0] || '');
    setExpenseDate(new Date());
    setNote('');
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setTitle(item.title || '');
    setAmount(String(item.amount));
    setCategory(item.category || 'Food & Dining');
    setSubcategory(item.subcategory || '');
    setPaymentMode(item.paymentMode || 'Cash');
    setExpenseDate(item.date ? new Date(item.date) : new Date());
    setNote(item.note || '');
    setModalVisible(true);
  };

  const handleCategoryChange = (val) => {
    setCategory(val);
    setSubcategory('');
  };

  const handleSave = async () => {
    const num = Number(amount);
    if (!num || num <= 0) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Valid Amount Required',
        message: 'Please enter an expense amount greater than 0.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        type: 'expense',
        title: title.trim() || subcategory || category,
        amount: num,
        category,
        subcategory,
        paymentMode,
        date: (expenseDate instanceof Date ? expenseDate : new Date(expenseDate)).toISOString(),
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
        message: e.response?.data?.message || 'Could not save expense entry.',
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
      title: 'Delete Expense',
      message: `Delete "${item.title || item.category}" (${formatCurrencyExact(item.amount)})?`,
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
  const stats = summary.data || {
    totalExpense: 0,
    thisMonthExpense: 0,
    todayExpense: 0,
    count: 0,
    topCategory: null,
  };

  const listHeader = (
    <View>

      <View style={[styles.totalCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <View style={styles.statTopRow}>
          <AppText variant="caption" style={[styles.statLabel, { color: palette.textMuted }]}>Total Expenses</AppText>
          {stats.topCategory ? (
            <View style={styles.topCatBadge}>
              <AppText variant="caption" style={[styles.topCatText, { color: palette.danger }]}>
                Top: {stats.topCategory.name}
              </AppText>
            </View>
          ) : null}
        </View>
        <AppText variant="h1" style={[styles.totalValue, { color: palette.danger }]}>
          {formatCurrencyExact(stats.totalExpense)}
        </AppText>
      </View>

      <View style={styles.statRow}>
        <View style={[styles.statCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <AppText variant="caption" style={[styles.statLabel, { color: palette.textMuted }]}>This Month</AppText>
          <AppText style={[styles.statValue, { color: palette.text }]}>{formatCurrencyExact(stats.thisMonthExpense)}</AppText>
        </View>
        <View style={[styles.statCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <AppText variant="caption" style={[styles.statLabel, { color: palette.textMuted }]}>Today's Spend</AppText>
          <AppText style={[styles.statValue, { color: palette.text }]}>{formatCurrencyExact(stats.todayExpense)}</AppText>
        </View>
      </View>

      <Input
        value={search}
        onChangeText={setSearch}
        placeholder="Search expenses, categories, notes..."
        leftIcon="search-outline"
        rightIcon={search ? 'close-circle' : undefined}
        onRightPress={() => setSearch('')}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
        {['All', ...categoryOptions].map((cat) => {
          const active = filterCat === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => setFilterCat(cat)}
              style={[
                styles.filterChip,
                { backgroundColor: active ? palette.surfaceAlt : palette.surface, borderColor: active ? palette.primary : palette.border },
              ]}
            >
              <AppText variant="caption" style={{ color: active ? palette.primary : palette.textMuted, fontWeight: active ? '700' : '500' }}>
                {cat}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.logHeader}>
        <AppText variant="h2">Expense Log</AppText>
        <View style={[styles.countBadge, { backgroundColor: palette.surfaceAlt }]}>
          <AppText variant="caption" style={[styles.countText, { color: palette.primary }]}>
            {records.length} records
          </AppText>
        </View>
      </View>
    </View>
  );

  return (
    <ScreenContainer>
      <Header
        title="Expense Tracker"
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
            <Loader text="Loading expenses..." />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="receipt-outline" size={42} color={colors.textMuted} />
              <AppText style={styles.emptyTitle}>No expenses found</AppText>
              <AppText variant="caption">Tap Add Expense above to log a new expense</AppText>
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
                <AppText style={[styles.itemTitle, { color: palette.text }]} numberOfLines={1}>
                  {item.title || item.category}
                </AppText>
              </View>
              <AppText style={[styles.amountText, { color: palette.danger }]}>-{formatCurrencyExact(item.amount)}</AppText>
            </View>

            <View style={styles.metaRow}>
              <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
                <Ionicons name="pricetag-outline" size={12} color={palette.primary} />
                <AppText variant="caption" style={[styles.pillText, { color: palette.text }]}>
                  {item.category}
                  {item.subcategory ? ` • ${item.subcategory}` : ''}
                </AppText>
              </View>
              <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
                <Ionicons name="card-outline" size={12} color={palette.accentTeal} />
                <AppText variant="caption" style={[styles.pillText, { color: palette.text }]}>{item.paymentMode || 'Cash'}</AppText>
              </View>
              <View style={[styles.pill, { backgroundColor: palette.surfaceAlt }]}>
                <Ionicons name="calendar-outline" size={12} color={palette.textMuted} />
                <AppText variant="caption" style={[styles.pillText, { color: palette.text }]}>{formatDate(item.date)}</AppText>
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
              <AppText variant="h2">{editingId ? 'Edit Expense' : 'Add Expense'}</AppText>
              <Pressable onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={palette.textMuted} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Input
                label="Title"
                value={title}
                onChangeText={setTitle}
                placeholder="E.g. Groceries, Uber Ride, Electricity Bill"
              />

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
                onChange={handleCategoryChange}
                searchable
                addLabel="+ Add New Category"
                onAddNew={async (newName) => {
                  const created = await createCategory({ name: newName, type: 'expense' });
                  await cats.reload();
                  setCategory(created.name);
                  setSubcategory('');
                }}
              />

              {category ? (
                <Dropdown
                  label="Subcategory"
                  value={subcategory}
                  options={subcategoryOptions}
                  onChange={setSubcategory}
                  placeholder="Select subcategory (optional)"
                  searchable
                  addLabel={`+ Add Subcategory to ${category}`}
                  onAddNew={async (newSub) => {
                    const found = categoryObjects.find((c) => c.name === category);
                    if (found) {
                      const nextSubs = Array.from(new Set([...(found.subcategories || []), newSub]));
                      await updateCategory(found._id, { subcategories: nextSubs });
                      await cats.reload();
                    }
                    setSubcategory(newSub);
                  }}
                />
              ) : null}

              <Dropdown
                label="Payment Mode"
                value={paymentMode}
                options={paymentModeOptions}
                onChange={setPaymentMode}
                searchable
                addLabel="+ Add New Payment Mode"
                onAddNew={async (newName) => {
                  const created = await createPaymentMode({ name: newName, modeType: 'UPI / QR Code' });
                  await modes.reload();
                  setPaymentMode(created.name);
                }}
              />

              <DatePicker
                label="Expense Date"
                value={expenseDate}
                onChange={setExpenseDate}
              />

              <Input
                label="Notes / Comments"
                value={note}
                onChangeText={setNote}
                placeholder="Add any extra details..."
                multiline
                numberOfLines={3}
                style={{ minHeight: 78, textAlignVertical: 'top' }}
              />

              <View style={styles.modalActions}>
                <Button title="Cancel" variant="secondary" onPress={() => setModalVisible(false)} />
                <Button
                  title={editingId ? 'Save Changes' : 'Add Expense'}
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
  topCatBadge: {
    backgroundColor: 'rgba(255, 92, 92, 0.16)',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  topCatText: {
    color: colors.danger,
    fontWeight: '600',
  },
  totalValue: {
    color: colors.danger,
    fontSize: 28,
  },
  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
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
  filterScroll: {
    marginBottom: 14,
  },
  filterChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.textMuted,
  },
  filterTextActive: {
    color: colors.primary,
    fontWeight: '700',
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
    flex: 1,
    marginRight: 8,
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
  itemTitle: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  amountText: {
    color: colors.danger,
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
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    marginBottom: 12,
  },
});
