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
import Header from '../../components/common/Header';
import AppText from '../../components/common/AppText';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import ColorPicker, { THEME_COLORS } from '../../components/common/ColorPicker';
import AlertDialog from '../../components/common/AlertDialog';
import Loader from '../../components/common/Loader';
import useFetch from '../../hooks/useFetch';
import {
  getPaymentModes,
  createPaymentMode,
  updatePaymentMode,
  deletePaymentMode,
} from '../../services/paymentModeService';
import { colors, radius } from '../../theme';

const MODE_TYPES = [
  { label: 'UPI / QR Code', icon: 'qr-code-outline' },
  { label: 'Credit Card', icon: 'card-outline' },
  { label: 'Debit Card', icon: 'card-outline' },
  { label: 'Cash', icon: 'cash-outline' },
  { label: 'Net Banking', icon: 'business-outline' },
  { label: 'Wallet', icon: 'wallet-outline' },
];

const iconForType = (modeType) => MODE_TYPES.find((m) => m.label === modeType)?.icon || 'card-outline';

export default function PaymentModesScreen({ navigation }) {
  const { data: modes, loading, reload } = useFetch(getPaymentModes);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [modeType, setModeType] = useState('UPI / QR Code');
  const [color, setColor] = useState(THEME_COLORS[4]);
  const [saving, setSaving] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setModeType('UPI / QR Code');
    setColor(THEME_COLORS[4]);
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setName(item.name);
    setModeType(item.modeType || 'UPI / QR Code');
    setColor(item.color || THEME_COLORS[4]);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Name Required',
        message: 'Please enter a payment mode name before saving.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }
    setSaving(true);
    try {
      const payload = { name: name.trim(), modeType, color };
      if (editingId) {
        await updatePaymentMode(editingId, payload);
      } else {
        await createPaymentMode(payload);
      }
      setModalVisible(false);
      reload();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Save Failed',
        message: e.response?.data?.message || 'Could not save payment mode.',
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
      title: 'Delete Payment Mode',
      message: `Are you sure you want to delete "${item.name}"?`,
      cancelText: 'Cancel',
      confirmText: 'Delete',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        await deletePaymentMode(item._id);
        reload();
      },
    });
  };

  return (
    <ScreenContainer>
      <Header
        title="Payment Modes"
        onLeft={() => navigation.goBack()}
        rightIcon="add-circle-outline"
        onRight={openCreate}
      />

      <FlatList
        data={modes || []}
        keyExtractor={(item) => item._id}
        refreshing={loading}
        onRefresh={reload}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          loading ? (
            <Loader text="Loading payment modes..." />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="card-outline" size={40} color={colors.textMuted} />
              <AppText style={styles.emptyTitle}>No payment modes yet</AppText>
              <AppText variant="caption" style={styles.emptySub}>
                Add your UPI, Cards, or Cash Wallets
              </AppText>
              <Button title="Add Payment Mode" onPress={openCreate} style={{ width: 200, marginTop: 14 }} />
            </View>
          )
        }
        renderItem={({ item }) => (
          <View style={styles.modeCard}>
            <View style={[styles.iconBadge, { backgroundColor: `${item.color || colors.accentTeal}22` }]}>
              <Ionicons
                name={iconForType(item.modeType)}
                size={22}
                color={item.color || colors.accentTeal}
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={styles.modeName}>{item.name}</AppText>
              <AppText variant="caption">{item.modeType}</AppText>
            </View>
            <View style={styles.actions}>
              <Pressable onPress={() => openEdit(item)} style={styles.actionBtn}>
                <Ionicons name="create-outline" size={18} color={colors.textMuted} />
              </Pressable>
              <Pressable onPress={() => handleDelete(item)} style={styles.actionBtn}>
                <Ionicons name="trash-outline" size={18} color={colors.danger} />
              </Pressable>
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
              <AppText variant="h2">{editingId ? 'Edit Payment Mode' : 'Add Payment Mode'}</AppText>
              <Pressable onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <AppText variant="caption" style={styles.fieldLabel}>Payment Mode Name</AppText>
              <Input
                value={name}
                onChangeText={setName}
                placeholder="Enter name (e.g. HDFC Credit Card, Paytm UPI, Cash Wallet)"
              />

              <AppText variant="caption" style={styles.fieldLabel}>Mode Type</AppText>
              <View style={styles.typeGrid}>
                {MODE_TYPES.map((m) => {
                  const selected = modeType === m.label;
                  return (
                    <Pressable
                      key={m.label}
                      onPress={() => setModeType(m.label)}
                      style={[styles.typeChip, selected && styles.typeChipActive]}
                    >
                      <Ionicons
                        name={m.icon}
                        size={16}
                        color={selected ? colors.text : colors.textMuted}
                      />
                      <AppText style={[styles.typeText, selected && styles.typeTextActive]}>
                        {m.label}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>

              <AppText variant="caption" style={styles.fieldLabel}>Theme Color</AppText>
              <ColorPicker value={color} onChange={setColor} />

              <View style={styles.modalActions}>
                <Pressable onPress={() => setModalVisible(false)} style={styles.cancelBtn}>
                  <AppText style={styles.cancelText}>Cancel</AppText>
                </Pressable>
                <Button
                  title={editingId ? 'Save Changes' : 'Create Payment Mode'}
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
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  modeName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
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
    maxHeight: '88%',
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
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  typeChipActive: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.primary,
  },
  typeText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  typeTextActive: {
    color: colors.text,
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    marginBottom: 10,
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
