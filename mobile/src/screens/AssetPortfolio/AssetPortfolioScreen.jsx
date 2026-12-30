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
  const [weightGrams, setWeightGrams] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const isWeightClass = /gold|silver|bullion|platinum/i.test(String(assetClass || ''));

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
    setWeightGrams('');
    setDescription('');
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setName(item.name);
    setAssetClass(item.assetClass || 'Savings Account Balance');
    setCurrentValue(String(item.currentValue));
    setWeightGrams(item.weightGrams > 0 ? String(item.weightGrams) : '');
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
      const parsedGrams = isWeightClass ? Math.max(0, Number(weightGrams) || 0) : 0;
      const payload = {
        name: name.trim(),
        assetClass,
        currentValue: numVal,
        weightGrams: parsedGrams,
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
      <LinearGradient
        colors={isDark ? ['#0E2A3A', '#171C30'] : ['#ECFEFF', '#FFFFFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.heroCard,
          { borderColor: isDark ? 'rgba(22, 197, 216, 0.28)' : 'rgba(8, 145, 178, 0.2)' },
        ]}
      >
        <View style={styles.heroTop}>
          <View style={styles.heroTitleRow}>
            <View style={[styles.heroIconPill, { backgroundColor: `${palette.accentTeal}1E` }]}>
              <Ionicons name="briefcase-outline" size={16} color={palette.accentTeal} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" style={[styles.heroLabel, { color: palette.textMuted }]}>
                TOTAL PORTFOLIO VALUE
              </AppText>
              <AppText style={[styles.totalValue, { color: palette.text }]} numberOfLines={1}>
                {formatCurrencyExact(stats.totalValue)}
              </AppText>
            </View>
          </View>
          <View style={[styles.countBadge, { backgroundColor: `${palette.accentTeal}1A` }]}>
            <AppText variant="caption" style={{ color: palette.accentTeal, fontWeight: '800', fontSize: 11 }}>
              {stats.count} {stats.count === 1 ? 'holding' : 'holdings'}
            </AppText>
          </View>
        </View>

        <View
          style={[
            styles.heroDivider,
            { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' },
          ]}
        />

        <View style={styles.heroStatsRow}>
          <View style={styles.heroStatCell}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>CLASSES</AppText>
            <AppText style={[styles.heroStatNum, { color: palette.accentPurple }]}>
              {stats.breakdown?.length || 0}
            </AppText>
          </View>
          <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
          <View style={[styles.heroStatCell, { flex: 1.4 }]}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>TOP CLASS</AppText>
            <AppText style={[styles.heroStatNum, { color: palette.text, fontSize: 13 }]} numberOfLines={1}>
              {stats.topClass?.name || stats.breakdown?.[0]?.assetClass || '—'}
            </AppText>
          </View>
          <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
          <View style={styles.heroStatCell}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>TOP SHARE</AppText>
            <AppText style={[styles.heroStatNum, { color: palette.primary }]}>
              {stats.breakdown?.[0]?.percent ?? 0}%
            </AppText>
          </View>
        </View>
      </LinearGradient>

      {stats.breakdown?.length > 0 ? (
        <View style={[styles.breakdownCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.breakdownHeader}>
            <AppText style={{ fontSize: 13.5, fontWeight: '700', color: palette.text }}>Allocation</AppText>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }}>
              {stats.breakdown.length} classes
            </AppText>
          </View>
          {stats.breakdown.map((b, idx) => {
            const barColor = classColorMap[b.assetClass] || PALETTE[idx % PALETTE.length];
            const liveGrams = (assets.data || [])
              .filter((a) => a.assetClass === b.assetClass)
              .reduce((s, a) => s + (Number(a.weightGrams) || 0), 0);
            const totalGrams = Number(b.totalGrams) > 0 ? Number(b.totalGrams) : +liveGrams.toFixed(3);
            return (
              <View key={b.assetClass} style={styles.barRow}>
                <View style={styles.barHeader}>
                  <View style={styles.barTitleWrap}>
                    <View style={[styles.barDot, { backgroundColor: barColor }]} />
                    <AppText style={[styles.barLabel, { color: palette.text, flex: 0, flexShrink: 1 }]} numberOfLines={1}>
                      {b.assetClass}
                    </AppText>
                    {totalGrams > 0 ? (
                      <View style={[styles.gramsBadge, { backgroundColor: `${barColor}1E` }]}>
                        <AppText variant="caption" style={{ color: barColor, fontSize: 10, fontWeight: '800' }}>
                          {totalGrams} g
                        </AppText>
                      </View>
                    ) : null}
                  </View>
                  <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11, fontWeight: '600' }}>
                    {formatCurrencyExact(b.total)} ({b.percent}%)
                  </AppText>
                </View>
                <View style={[styles.barTrack, { backgroundColor: palette.surfaceAlt }]}>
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

      <View style={{ paddingHorizontal: 16 }}>
        {listHeader}
      </View>

      <FlatList
        ref={listRef}
        data={records}
        keyExtractor={(item) => item._id}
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
            <View
              style={[
                styles.assetRow,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                  borderLeftColor: accent,
                },
                index === 0 && styles.assetRowFirst,
                index === records.length - 1 && styles.assetRowLast,
              ]}
            >
              <View style={[styles.assetIconBadge, { backgroundColor: `${accent}1A` }]}>
                <Ionicons name="briefcase-outline" size={16} color={accent} />
              </View>

              <View style={styles.assetMid}>
                <AppText style={[styles.assetName, { color: palette.text }]} numberOfLines={1}>
                  {item.name}
                </AppText>
                <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }} numberOfLines={1}>
                  {item.assetClass}
                  {item.weightGrams > 0 ? ` • ${item.weightGrams} g` : ''} • {sharePct}%
                  {item.description ? ` • ${item.description}` : ''}
                </AppText>
              </View>

              <View style={styles.assetRight}>
                <AppText style={[styles.valueText, { color: accent }]} numberOfLines={1}>
                  {formatCurrencyExact(item.currentValue)}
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
          );
        }}
      />

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView
          behavior="padding"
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

              {isWeightClass ? (
                <Input
                  label="Weight (Grams)"
                  value={weightGrams}
                  onChangeText={setWeightGrams}
                  placeholder="E.g. 10.5"
                  keyboardType="decimal-pad"
                />
              ) : null}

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
  heroTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  heroIconPill: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroStatCell: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  heroSep: {
    width: 1,
    height: 24,
  },
  heroStatNum: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 1,
  },
  countBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  countText: {
    color: colors.accentTeal,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 1,
  },
  heroDivider: {
    height: 1,
    marginVertical: 10,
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
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  barRow: {
    marginBottom: 7,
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
  gramsBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    marginLeft: 6,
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
  assetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderLeftWidth: 3.5,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    gap: 10,
  },
  assetRowFirst: {
    borderTopWidth: 1,
    borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md,
  },
  assetRowLast: {
    borderBottomLeftRadius: radius.md,
    borderBottomRightRadius: radius.md,
  },
  assetIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  assetMid: {
    flex: 1,
    gap: 2,
  },
  assetName: {
    fontSize: 14,
    fontWeight: '700',
  },
  assetRight: {
    alignItems: 'flex-end',
    gap: 3,
  },
  valueText: {
    fontSize: 13.5,
    fontWeight: '800',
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
