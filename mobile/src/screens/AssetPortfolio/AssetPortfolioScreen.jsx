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
import { LinearGradient } from 'expo-linear-gradient';
import ScreenContainer from '../../components/layout/ScreenContainer';
import {
  Header,
  AppText,
  Input,
  Button,
  Dropdown,
  AlertDialog,
  Loader,
  FadeSlideIn,
  ScalePressable,
} from '../../components/common';
import useFetch from '../../hooks/useFetch';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
import {
  getAssets,
  getAssetSummary,
  createAsset,
  updateAsset,
  deleteAsset,
} from '../../services/assetService';
import { getAssetClasses, createAssetClass } from '../../services/assetClassService';
import { formatCurrencyExact } from '../../utils/format';
import { colors, radius } from '../../theme';

const PALETTE = [colors.accentTeal, colors.primary, colors.accentPurple, colors.success, colors.accentOrange];

export default function AssetPortfolioScreen({ navigation }) {
  const listRef = useScrollToTop();
  const { isDark, colors: palette } = useThemeMode();
  const [filterClass, setFilterClass] = useState('All');
  const [search, setSearch] = useState('');

  const assets = useFetch(() => getAssets({ assetClass: filterClass }), [filterClass]);
  const summary = useFetch(getAssetSummary);
  const classes = useFetch(getAssetClasses);

  const assetClassOptions = useMemo(() => (classes.data || []).map((c) => c.name), [classes.data]);
  const classColorMap = useMemo(() => {
    const map = {};
    (classes.data || []).forEach((c, i) => {
      map[c.name] = c.color || PALETTE[i % PALETTE.length];
    });
    return map;
  }, [classes.data]);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [assetClass, setAssetClass] = useState('');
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
    setAssetClass(assetClassOptions[0] || '');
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

  const records = useMemo(() => {
    const list = assets.data || [];
    if (!search.trim()) return list;
    const q = search.trim().toLowerCase();
    return list.filter(
      (item) =>
        item.name?.toLowerCase().includes(q) ||
        item.assetClass?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
    );
  }, [assets.data, search]);

  const stats = summary.data || { totalValue: 0, count: 0, topClass: null, breakdown: [] };

  const listHeader = (
    <View>
      <LinearGradient colors={isDark ? ['#122B3B', '#1A1A2E'] : ['#FFFFFF', '#ECFEFF']} style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View>
            <AppText variant="caption" style={styles.heroEyebrow}>
              TOTAL PORTFOLIO VALUE
            </AppText>
            <AppText variant="h1" style={[styles.totalValue, { color: isDark ? '#FFFFFF' : colors.text }]}>
              {formatCurrencyExact(stats.totalValue)}
            </AppText>
          </View>
          <View style={styles.countBadge}>
            <AppText variant="caption" style={styles.countText}>
              {stats.count} {stats.count === 1 ? 'holding' : 'holdings'}
            </AppText>
          </View>
        </View>

        <View style={styles.heroDivider} />

        <View style={styles.heroFooter}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <AppText variant="caption">Top Asset Class</AppText>
            <AppText style={styles.topClassText} numberOfLines={1}>
              {stats.topClass ? `${stats.topClass.name}` : 'None yet'}
            </AppText>
          </View>
          <ScalePressable
            onPress={() => navigation.navigate('AssetClasses')}
            style={[styles.managePill, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}
          >
            <Ionicons name="layers-outline" size={14} color={palette.accentTeal} />
            <AppText variant="caption" style={[styles.manageText, { color: palette.text }]}>Asset Classes</AppText>
          </ScalePressable>
        </View>
      </LinearGradient>

      {stats.breakdown?.length > 0 ? (
        <View style={[styles.breakdownCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.breakdownHeader}>
            <AppText variant="h2" style={{ fontSize: 15 }}>Portfolio Allocation</AppText>
            <AppText variant="caption">{stats.breakdown.length} classes</AppText>
          </View>
          {stats.breakdown.map((b, idx) => {
            const barColor = classColorMap[b.assetClass] || PALETTE[idx % PALETTE.length];
            return (
              <View key={b.assetClass} style={styles.barRow}>
                <View style={styles.barHeader}>
                  <View style={styles.barTitleWrap}>
                    <View style={[styles.barDot, { backgroundColor: barColor }]} />
                    <AppText style={styles.barLabel} numberOfLines={1}>{b.assetClass}</AppText>
                  </View>
                  <AppText variant="caption" style={styles.barVal}>
                    {formatCurrencyExact(b.total)} ({b.percent}%)
                  </AppText>
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${Math.max(b.percent, 3)}%`, backgroundColor: barColor },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>
      ) : null}

      <Input
        value={search}
        onChangeText={setSearch}
        placeholder="Search banks, funds, account refs..."
        leftIcon="search-outline"
        rightIcon={search ? 'close-circle' : undefined}
        onRightPress={() => setSearch('')}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
        {['All', ...assetClassOptions].map((cls) => {
          const active = filterClass === cls;
          return (
            <Pressable
              key={cls}
              onPress={() => setFilterClass(cls)}
              style={[
                styles.filterChip,
                { backgroundColor: active ? palette.surfaceAlt : palette.surface, borderColor: active ? palette.primary : palette.border },
              ]}
            >
              <AppText variant="caption" style={{ color: active ? palette.primary : palette.textMuted, fontWeight: active ? '700' : '500' }}>
                {cls}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.logHeader}>
        <AppText variant="h2">Holdings</AppText>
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
        ref={listRef}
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
        renderItem={({ item, index }) => {
          const accent = classColorMap[item.assetClass] || PALETTE[index % PALETTE.length];
          const sharePct =
            stats.totalValue > 0 ? ((item.currentValue / stats.totalValue) * 100).toFixed(1) : '0.0';

          return (
            <FadeSlideIn delay={Math.min(index, 8) * 40}>
              <View style={[styles.assetCard, { backgroundColor: palette.surface, borderColor: palette.border, borderLeftColor: accent }]}>
                <View style={styles.assetTop}>
                  <View style={styles.snWrap}>
                    <View style={[styles.assetIconBadge, { backgroundColor: `${accent}20` }]}>
                      <Ionicons name="briefcase-outline" size={18} color={accent} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText style={styles.assetName} numberOfLines={1}>{item.name}</AppText>
                      <AppText variant="caption" style={{ color: accent, fontWeight: '600' }} numberOfLines={1}>
                        {item.assetClass}
                      </AppText>
                    </View>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <AppText style={[styles.valueText, { color: accent }]}>
                      {formatCurrencyExact(item.currentValue)}
                    </AppText>
                    <AppText variant="caption">{sharePct}% share</AppText>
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
            </FadeSlideIn>
          );
        }}
      />

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={[styles.modalSheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
            <View style={styles.modalHeader}>
              <AppText variant="h2">{editingId ? 'Edit Asset' : 'Add Asset'}</AppText>
              <Pressable onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={palette.textMuted} />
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
                addLabel="+ Add New Asset Class"
                onAddNew={async (newName) => {
                  const created = await createAssetClass({ name: newName });
                  await classes.reload();
                  setAssetClass(created.name);
                }}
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
  heroCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 18,
    marginBottom: 14,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroEyebrow: {
    color: colors.accentTeal,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  countBadge: {
    backgroundColor: 'rgba(22, 197, 216, 0.16)',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  countText: {
    color: colors.accentTeal,
    fontWeight: '700',
  },
  totalValue: {
    color: '#FFFFFF',
    fontSize: 28,
  },
  heroDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topClassText: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  managePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  manageText: {
    color: colors.text,
    fontWeight: '600',
  },
  breakdownCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 14,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  barRow: {
    marginBottom: 10,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  barTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  barDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 7,
  },
  barLabel: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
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
    borderLeftWidth: 4,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
  },
  assetTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  snWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  assetIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  assetName: {
    fontSize: 15,
    fontWeight: '700',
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
