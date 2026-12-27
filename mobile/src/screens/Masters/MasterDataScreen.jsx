import React, { useState } from 'react';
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
  ColorPicker,
  THEME_COLORS,
  AlertDialog,
  Loader,
} from '../../components/common';
import useFetch from '../../hooks/useFetch';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
import { getMasters, createMaster, updateMaster, deleteMaster, seedDefaultMasters } from '../../services/masterService';
import { colors, radius } from '../../theme';

const MASTER_GROUPS = [
  { label: 'Goal Categories', value: 'goal_category' },
  { label: 'Plan Categories', value: 'plan_category' },
  { label: 'Place Categories', value: 'place_category' },
  { label: 'Book Genres', value: 'book_genre' },
  { label: 'Document Types (Personal)', value: 'document_type' },
  { label: 'Company Document Types', value: 'company_doc_type' },
  { label: 'Companies', value: 'company_name' },
  { label: 'Diet Meal Types', value: 'diet_meal_type' },
  { label: 'Trade Strategies', value: 'trade_strategy' },
  { label: 'Trade Brokers', value: 'trade_broker' },
];

export default function MasterDataScreen({ navigation }) {
  const listRef = useScrollToTop();
  const { colors: palette } = useThemeMode();
  const [group, setGroup] = useState('goal_category');
  const { data: items, loading, reload } = useFetch(() => getMasters({ group }), [group]);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState(THEME_COLORS[2]);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      const res = await seedDefaultMasters();
      reload();
      const total =
        (res.categoriesAdded || 0) +
        (res.paymentModesAdded || 0) +
        (res.assetClassesAdded || 0) +
        (res.masterOptionsAdded || 0);
      setAlertState({
        visible: true,
        type: 'success',
        title: 'Daily Masters Loaded',
        message: total > 0
          ? `Added ${res.categoriesAdded} categories, ${res.paymentModesAdded} payment modes, ${res.assetClassesAdded} asset classes, and ${res.masterOptionsAdded} master options.`
          : 'All daily-use default masters are already present.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Load Failed',
        message: e.response?.data?.message || 'Could not load default masters.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setSeeding(false);
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setColor(THEME_COLORS[2]);
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setName(item.name);
    setColor(item.color || THEME_COLORS[2]);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Name Required',
        message: 'Please enter a name for this master item.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }

    setSaving(true);
    try {
      const payload = { group, name: name.trim(), color };
      if (editingId) {
        await updateMaster(editingId, payload);
      } else {
        await createMaster(payload);
      }
      setModalVisible(false);
      reload();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Save Failed',
        message: e.response?.data?.message || 'Could not save master item.',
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
      title: 'Delete Master Item',
      message: `Delete "${item.name}"?`,
      cancelText: 'Cancel',
      confirmText: 'Delete',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        await deleteMaster(item._id);
        reload();
      },
    });
  };

  const activeGroupLabel = MASTER_GROUPS.find((g) => g.value === group)?.label || 'Master';

  return (
    <ScreenContainer>
      <Header
        title="Master Data"
        onLeft={() => navigation.goBack()}
        rightIcon="add-circle-outline"
        onRight={openCreate}
      />

      <View style={styles.filterWrap}>
        <Dropdown
          label="Master Type"
          value={group}
          options={MASTER_GROUPS}
          onChange={setGroup}
          containerStyle={{ marginBottom: 10 }}
        />
        <Button
          title="Load Daily-Use Defaults (All Masters)"
          variant="secondary"
          size="sm"
          icon="sparkles-outline"
          onPress={handleSeedDefaults}
          loading={seeding}
        />
      </View>

      <FlatList
        ref={listRef}
        data={items || []}
        keyExtractor={(item) => item._id}
        refreshing={loading}
        onRefresh={reload}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          loading ? (
            <Loader text="Loading master items..." />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="options-outline" size={40} color={colors.textMuted} />
              <AppText style={styles.emptyTitle}>No {activeGroupLabel.toLowerCase()} yet</AppText>
              <AppText variant="caption" style={styles.emptySub}>
                Tap + above to add options for {activeGroupLabel.toLowerCase()}
              </AppText>
            </View>
          )
        }
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <View style={[styles.colorDot, { backgroundColor: item.color || colors.primary }]} />
            <AppText style={[styles.name, { color: palette.text }]}>{item.name}</AppText>
            <View style={styles.actions}>
              <Pressable onPress={() => openEdit(item)} style={styles.actionBtn}>
                <Ionicons name="create-outline" size={18} color={palette.textMuted} />
              </Pressable>
              <Pressable onPress={() => handleDelete(item)} style={styles.actionBtn}>
                <Ionicons name="trash-outline" size={18} color={palette.danger} />
              </Pressable>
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
              <AppText variant="h2">{editingId ? `Edit ${activeGroupLabel}` : `Add ${activeGroupLabel}`}</AppText>
              <Pressable onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={palette.textMuted} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Input
                label="Name"
                value={name}
                onChangeText={setName}
                placeholder={`Enter ${activeGroupLabel.toLowerCase()} name`}
              />

              <AppText variant="caption" style={styles.fieldLabel}>Theme Color</AppText>
              <ColorPicker value={color} onChange={setColor} />

              <View style={styles.modalActions}>
                <Button title="Cancel" variant="secondary" onPress={() => setModalVisible(false)} />
                <Button
                  title={editingId ? 'Save Changes' : 'Create'}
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
  filterWrap: {
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '600',
  },
  emptySub: {
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 12,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    padding: 6,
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
    maxHeight: '80%',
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
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
    marginBottom: 10,
  },
});
