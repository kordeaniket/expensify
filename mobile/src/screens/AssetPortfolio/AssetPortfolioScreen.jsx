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
  AlertDialog,
  Loader,
} from '../../components/common';
import useFetch from '../../hooks/useFetch';
import {
  getAssets,
  getAssetSummary,
  createAsset,
  updateAsset,
  deleteAsset,
} from '../../services/assetService';
import { getAssetClasses } from '../../services/assetClassService';
import { formatCurrencyExact } from '../../utils/format';
import { colors, radius } from '../../theme';

const DEFAULT_ASSET_CLASSES = [
  'Savings Account Balance',
  'Fixed Deposit',
  'Mutual Funds / SIP',
  'Stocks / Demat',
  'Gold / Commodities',
  'Real Estate',
  'PPF / EPF',
  'Crypto',
];

export default function AssetPortfolioScreen({ navigation }) {
  const [filterClass, setFilterClass] = useState('All');

  const assets = useFetch(() => getAssets({ assetClass: filterClass }), [filterClass]);
  const summary = useFetch(getAssetSummary);
  const classes = useFetch(getAssetClasses);

  const assetClassOptions = useMemo(() => {
    const custom = (classes.data || []).map((c) => c.name);
    return Array.from(new Set([...custom, ...DEFAULT_ASSET_CLASSES]));
  }, [classes.data]);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [assetClass, setAssetClass] = useState('Savings Account Balance');
  const [currentValue, setCurrentValue] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const refreshAll = () => {
    assets.reload();
    summary.reload();
    classes.reload();
  };

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setAssetClass(assetClassOptions[0] || 'Savings Account Balance');
    setCurrentValue('');
    setDescription('');
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setName(item.name);
    setAssetClass(item.assetClass || 'Savings Account Balance');
    setCurrentValue(String(item.currentValue));
    setDescription(item.description || '');
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Asset Name Required',
        message: 'Please enter the asset name or institution.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }

    const numVal = Number(currentValue);
    if (Number.isNaN(numVal) || numVal < 0 || currentValue.trim() === '') {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Valid Value Required',
        message: 'Please enter a valid current value in INR.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        assetClass,
        currentValue: numVal,
        description: description.trim(),
      };
      if (editingId) {
        await updateAsset(editingId, payload);
      } else {
        await createAsset(payload);
      }
      setModalVisible(false);
      refreshAll();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Save Failed',
        message: e.response?.data?.message || 'Could not record asset.',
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
      title: 'Delete Asset',
      message: `Delete "${item.name}" (${formatCurrencyExact(item.currentValue)})?`,
      cancelText: 'Cancel',
      confirmText: 'Delete',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        await deleteAsset(item._id);
        refreshAll();
      },
    });
  };

  const records = assets.data || [];
  const stats = summary.data || { totalValue: 0, count: 0, topClass: null, breakdown: [] };

  const listHeader = (
    <View>
      <View style={styles.heroActions}>
        <Button
          title="Add Asset"
          icon="add-circle-outline"
          onPress={openCreate}
          style={{ flex: 1 }}
        />
        <Button
          title="Asset Classes"
          variant="secondary"
          icon="layers-outline"
          onPress={() => navigation.navigate('AssetClasses')}
        />
      </View>

      <View style={styles.totalCard}>
        <View style={styles.statTopRow}>
          <AppText variant="caption" style={styles.statLabel}>Total Portfolio Value</AppText>
          <View style={styles.countBadge}>
            <AppText variant="caption" style={styles.countText}>{stats.count} assets</AppText>
          </View>
        </View>
        <AppText variant="h1" style={styles.totalValue}>
          {formatCurrencyExact(stats.totalValue)}
        </AppText>
        {stats.topClass ? (
          <AppText variant="caption" style={styles.topSub}>
            Top Class: {stats.topClass.name} ({formatCurrencyExact(stats.topClass.total)})
          </AppText>
        ) : null}
      </View>

      {stats.breakdown?.length > 0 ? (
        <View style={styles.breakdownCard}>
          <AppText variant="caption" style={styles.breakdownTitle}>Portfolio Allocation</AppText>
          {stats.breakdown.map((b) => (
            <View key={b.assetClass} style={styles.barRow}>
              <View style={styles.barHeader}>
                <AppText style={styles.barLabel} numberOfLines={1}>{b.assetClass}</AppText>
                <AppText variant="caption" style={styles.barVal}>
                  {formatCurrencyExact(b.total)} ({b.percent}%)
                </AppText>
              </View>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${Math.max(b.percent, 3)}%` }]} />
              </View>
            </View>
          ))}
        </View>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
        {['All', ...assetClassOptions].map((cls) => {
          const active = filterClass === cls;
          return (
            <Pressable
              key={cls}
              onPress={() => setFilterClass(cls)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <AppText variant="caption" style={[styles.filterText, active && styles.filterTextActive]}>
                {cls}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.logHeader}>
        <AppText variant="h2">Assets</AppText>
        <AppText variant="caption">{records.length} items</AppText>
      </View>
    </View>
  );

  return (
    <ScreenContainer>
      <Header
        title="Asset Portfolio"
        onLeft={() => navigation.goBack()}
        rightIcon="add-circle-outline"
        onRight={openCreate}
      />

      <FlatList
        data={records}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={listHeader}
        refreshing={assets.loading}
        onRefresh={refreshAll}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          assets.loading ? (
            <Loader text="Loading portfolio..." />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="wallet-outline" size={42} color={colors.textMuted} />
              <AppText style={styles.emptyTitle}>No assets recorded yet</AppText>
              <AppText variant="caption">Tap Add Asset above to track your holdings</AppText>
            </View>
          )
        }
        renderItem={({ item, index }) => (
          <View style={styles.assetCard}>
            <View style={styles.assetTop}>
              <View style={styles.snWrap}>
                <View style={styles.snBadge}>
                  <AppText variant="caption" style={styles.snText}>#{index + 1}</AppText>
                </View>
                <AppText style={styles.assetName} numberOfLines={1}>{item.name}</AppText>
              </View>
              <AppText style={styles.valueText}>{formatCurrencyExact(item.currentValue)}</AppText>
            </View>

            <View style={styles.metaRow}>
              <View style={styles.pill}>
                <Ionicons name="layers-outline" size={12} color={colors.accentTeal} />
                <AppText variant="caption" style={styles.pillText}>{item.assetClass}</AppText>
              </View>
            </View>

            <View style={styles.assetBottom}>
              <AppText variant="caption" style={styles.descText} numberOfLines={2}>
                {item.description || 'No account reference'}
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
        )}
      />

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <AppText variant="h2">{editingId ? 'Edit Asset' : 'Add Asset'}</AppText>
              <Pressable onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Input
                label="Asset Name / Institution"
                value={name}
                onChangeText={setName}
                placeholder="E.g. SBI Savings, Zerodha Account, HDFC FD"
              />

              <Dropdown
                label="Asset Class"
                value={assetClass}
                options={assetClassOptions}
                onChange={setAssetClass}
                searchable
              />

              <Input
                label="Current Value (INR)"
                value={currentValue}
                onChangeText={setCurrentValue}
                placeholder="0.00"
                keyboardType="decimal-pad"
              />

              <Input
                label="Description / Account Ref"
                value={description}
                onChangeText={setDescription}
                placeholder="E.g. Account no or units details..."
                multiline
                numberOfLines={3}
                style={{ minHeight: 78, textAlignVertical: 'top' }}
              />

              <View style={styles.modalActions}>
                <Button title="Cancel" variant="secondary" onPress={() => setModalVisible(false)} />
                <Button
                  title={editingId ? 'Save Changes' : 'Record Asset'}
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
  heroActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  totalCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 16,
    marginBottom: 12,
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
  countBadge: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  countText: {
    color: colors.primary,
    fontWeight: '600',
  },
  totalValue: {
    color: colors.accentTeal,
    fontSize: 28,
  },
  topSub: {
    marginTop: 6,
  },
  breakdownCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 14,
  },
  breakdownTitle: {
    color: colors.textMuted,
    fontWeight: '700',
    marginBottom: 10,
  },
  barRow: {
    marginBottom: 10,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  barLabel: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  barVal: {
    color: colors.textMuted,
  },
  barTrack: {
    height: 6,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.accentTeal,
    borderRadius: 3,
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
  assetCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
  },
  assetTop: {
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
  assetName: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  valueText: {
    color: colors.accentTeal,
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
  assetBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  descText: {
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
