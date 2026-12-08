import React, { useState, useRef } from 'react';
import {
  View,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  TextInput,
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
import SegmentPills from '../../components/common/SegmentPills';
import ColorPicker, { THEME_COLORS } from '../../components/common/ColorPicker';
import AlertDialog from '../../components/common/AlertDialog';
import Loader from '../../components/common/Loader';
import useFetch from '../../hooks/useFetch';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../services/categoryService';
import { colors, radius } from '../../theme';

const TYPE_OPTIONS = [
  { key: 'expense', label: 'Expense' },
  { key: 'income', label: 'Income' },
];

export default function CategoriesScreen({ navigation }) {
  const [filterType, setFilterType] = useState('expense');
  const { data: categories, loading, reload } = useFetch(() => getCategories({ type: filterType }), [filterType]);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [color, setColor] = useState(THEME_COLORS[0]);
  const [subcategories, setSubcategories] = useState([]);
  const [subInput, setSubInput] = useState('');
  const [editingSubIdx, setEditingSubIdx] = useState(null);
  const [editingSubText, setEditingSubText] = useState('');
  const [saving, setSaving] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });
  const lastTapRef = useRef({ index: -1, time: 0 });

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setType(filterType);
    setColor(THEME_COLORS[0]);
    setSubcategories([]);
    setSubInput('');
    setEditingSubIdx(null);
    setModalVisible(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat._id);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color || THEME_COLORS[0]);
    setSubcategories(cat.subcategories || []);
    setSubInput('');
    setEditingSubIdx(null);
    setModalVisible(true);
  };

  const addSubcategory = () => {
    const trimmed = subInput.trim();
    if (!trimmed) return;
    if (!subcategories.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSubcategories((prev) => [...prev, trimmed]);
    }
    setSubInput('');
  };

  const startRenameSub = (idx) => {
    setEditingSubIdx(idx);
    setEditingSubText(subcategories[idx]);
  };

  const commitRenameSub = () => {
    if (editingSubIdx === null) return;
    const trimmed = editingSubText.trim();
    if (trimmed) {
      setSubcategories((prev) => prev.map((item, i) => (i === editingSubIdx ? trimmed : item)));
    }
    setEditingSubIdx(null);
    setEditingSubText('');
  };

  const handleTagPress = (idx) => {
    const now = Date.now();
    if (lastTapRef.current.index === idx && now - lastTapRef.current.time < 320) {
      startRenameSub(idx);
      lastTapRef.current = { index: -1, time: 0 };
    } else {
      lastTapRef.current = { index: idx, time: now };
    }
  };

  const removeSub = (idx) => {
    if (editingSubIdx === idx) setEditingSubIdx(null);
    setSubcategories((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Category Name Required',
        message: 'Please enter a category name before saving.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }
    setSaving(true);
    try {
      const payload = { name: name.trim(), type, color, subcategories };
      if (editingId) {
        await updateCategory(editingId, payload);
      } else {
        await createCategory(payload);
      }
      setModalVisible(false);
      reload();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Save Failed',
        message: e.response?.data?.message || 'Could not save category.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (cat) => {
    setAlertState({
      visible: true,
      type: 'danger',
      title: 'Delete Category',
      message: `Are you sure you want to delete "${cat.name}"?`,
      cancelText: 'Cancel',
      confirmText: 'Delete',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        await deleteCategory(cat._id);
        reload();
      },
    });
  };

  return (
    <ScreenContainer>
      <Header
        title="Categories"
        onLeft={() => navigation.goBack()}
        rightIcon="add-circle-outline"
        onRight={openCreate}
      />

      <View style={styles.filterWrap}>
        <SegmentPills options={TYPE_OPTIONS} active={filterType} onChange={setFilterType} />
      </View>

      <FlatList
        data={categories || []}
        keyExtractor={(item) => item._id}
        refreshing={loading}
        onRefresh={reload}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          loading ? (
            <Loader text="Loading categories..." />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="pricetag-outline" size={40} color={colors.textMuted} />
              <AppText style={styles.emptyTitle}>No {filterType} categories yet</AppText>
              <AppText variant="caption" style={styles.emptySub}>
                Tap + above to create your first category
              </AppText>
              <Button title="Add Category" onPress={openCreate} style={{ width: 180, marginTop: 14 }} />
            </View>
          )
        }
        renderItem={({ item }) => (
          <View style={styles.catCard}>
            <View style={styles.catTop}>
              <View style={styles.catTitleRow}>
                <View style={[styles.colorDot, { backgroundColor: item.color || colors.primary }]} />
                <View style={{ flex: 1 }}>
                  <AppText style={styles.catName}>{item.name}</AppText>
                  <AppText variant="caption">
                    {item.subcategories?.length || 0} subcategories
                  </AppText>
                </View>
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
            {item.subcategories?.length > 0 && (
              <View style={styles.subPreviewRow}>
                {item.subcategories.map((sub, i) => (
                  <View key={`${sub}-${i}`} style={styles.subPreviewPill}>
                    <AppText variant="caption" style={styles.subPreviewText}>{sub}</AppText>
                  </View>
                ))}
              </View>
            )}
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
              <AppText variant="h2">{editingId ? 'Edit Category' : 'Add Category'}</AppText>
              <Pressable onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <AppText variant="caption" style={styles.fieldLabel}>Category Name</AppText>
              <Input
                value={name}
                onChangeText={setName}
                placeholder="Enter category name (e.g. Health, Gift)"
              />

              <AppText variant="caption" style={styles.fieldLabel}>Category Type</AppText>
              <View style={{ marginBottom: 14 }}>
                <SegmentPills options={TYPE_OPTIONS} active={type} onChange={setType} />
              </View>

              <AppText variant="caption" style={styles.fieldLabel}>Theme Color</AppText>
              <ColorPicker value={color} onChange={setColor} />

              <View style={styles.subHeaderRow}>
                <AppText variant="caption" style={styles.fieldLabel}>Manage Subcategories</AppText>
                <View style={styles.countBadge}>
                  <AppText variant="caption" style={styles.countText}>
                    {subcategories.length} total
                  </AppText>
                </View>
              </View>

              <View style={styles.subInputRow}>
                <TextInput
                  value={subInput}
                  onChangeText={setSubInput}
                  onSubmitEditing={addSubcategory}
                  placeholder="Add subcategory (e.g. Electricity, Water)"
                  placeholderTextColor={colors.textMuted}
                  style={styles.subInput}
                  returnKeyType="done"
                />
                <Pressable onPress={addSubcategory} style={styles.addSubBtn}>
                  <AppText style={styles.addSubText}>Add</AppText>
                </Pressable>
              </View>

              {subcategories.length === 0 ? (
                <View style={styles.emptySubBox}>
                  <AppText variant="caption">No subcategories added yet.</AppText>
                </View>
              ) : (
                <View style={styles.tagWrap}>
                  {subcategories.map((sub, idx) =>
                    editingSubIdx === idx ? (
                      <View key={`edit-${idx}`} style={styles.tagEditWrap}>
                        <TextInput
                          value={editingSubText}
                          onChangeText={setEditingSubText}
                          onSubmitEditing={commitRenameSub}
                          onBlur={commitRenameSub}
                          autoFocus
                          style={styles.tagEditInput}
                        />
                        <Pressable onPress={commitRenameSub}>
                          <Ionicons name="checkmark" size={16} color={colors.success} />
                        </Pressable>
                      </View>
                    ) : (
                      <Pressable key={`${sub}-${idx}`} onPress={() => handleTagPress(idx)} style={styles.tag}>
                        <AppText style={styles.tagText}>{sub}</AppText>
                        <Pressable onPress={() => startRenameSub(idx)} hitSlop={6}>
                          <Ionicons name="create-outline" size={14} color={colors.textMuted} />
                        </Pressable>
                        <Pressable onPress={() => removeSub(idx)} hitSlop={6}>
                          <Ionicons name="close" size={14} color={colors.danger} />
                        </Pressable>
                      </Pressable>
                    )
                  )}
                </View>
              )}

              <AppText variant="caption" style={styles.tipText}>
                💡 Tip: Double-click a tag or click the edit icon to rename it inline.
              </AppText>

              <View style={styles.modalActions}>
                <Pressable onPress={() => setModalVisible(false)} style={styles.cancelBtn}>
                  <AppText style={styles.cancelText}>Cancel</AppText>
                </Pressable>
                <Button
                  title={editingId ? 'Save Changes' : 'Create Category'}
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
    marginBottom: 12,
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
  },
  catCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
  },
  catTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 12,
  },
  catName: {
    fontSize: 15,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    padding: 6,
  },
  subPreviewRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
    paddingLeft: 26,
  },
  subPreviewPill: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  subPreviewText: {
    color: colors.text,
    fontSize: 11,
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
  subHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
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
  subInputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  subInput: {
    flex: 1,
    backgroundColor: colors.surface,
    color: colors.text,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  addSubBtn: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  addSubText: {
    color: colors.primary,
    fontWeight: '700',
  },
  emptySubBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    alignItems: 'center',
    marginBottom: 8,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tagText: {
    fontSize: 13,
  },
  tagEditWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  tagEditInput: {
    color: colors.text,
    fontSize: 13,
    minWidth: 70,
    padding: 0,
  },
  tipText: {
    marginBottom: 18,
    lineHeight: 18,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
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
