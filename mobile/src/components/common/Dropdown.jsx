import React, { useState, useMemo } from 'react';
import {
  View,
  Modal,
  Pressable,
  FlatList,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppText from './AppText';
import { useThemeMode } from '../../context/ThemeContext';
import { colors, radius } from '../../theme';

export default function Dropdown({
  label,
  value,
  options = [],
  onChange,
  placeholder = 'Select an option',
  searchable = false,
  onAddNew,
  addLabel,
  containerStyle,
}) {
  const { colors: palette } = useThemeMode();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [addingMode, setAddingMode] = useState(false);
  const [newItemText, setNewItemText] = useState('');
  const [addingLoading, setAddingLoading] = useState(false);

  const normalized = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === 'string' ? { label: opt, value: opt } : opt
      ),
    [options]
  );

  const selectedItem = normalized.find((o) => o.value === value);

  const filtered = useMemo(() => {
    if (!query.trim()) return normalized;
    const q = query.trim().toLowerCase();
    return normalized.filter((o) => o.label.toLowerCase().includes(q));
  }, [normalized, query]);

  const closeSheet = () => {
    setOpen(false);
    setQuery('');
    setAddingMode(false);
    setNewItemText('');
  };

  const handleSelect = (item) => {
    onChange(item.value);
    closeSheet();
  };

  const handleConfirmAdd = async () => {
    const trimmed = newItemText.trim();
    if (!trimmed || !onAddNew) return;
    setAddingLoading(true);
    try {
      await onAddNew(trimmed);
      closeSheet();
    } finally {
      setAddingLoading(false);
    }
  };

  const addButtonLabel = addLabel || `+ Add New ${label || 'Item'}`;

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? (
        <AppText variant="caption" style={[styles.label, { color: palette.textMuted }]}>
          {label}
        </AppText>
      ) : null}

      <Pressable
        onPress={() => setOpen(true)}
        style={[styles.trigger, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <View style={styles.triggerLeft}>
          {selectedItem?.icon ? (
            <Ionicons
              name={selectedItem.icon}
              size={18}
              color={selectedItem.color || palette.primary}
              style={{ marginRight: 10 }}
            />
          ) : null}
          <AppText style={[styles.triggerText, { color: selectedItem ? palette.text : palette.textMuted }]}>
            {selectedItem ? selectedItem.label : placeholder}
          </AppText>
        </View>
        <Ionicons name="chevron-down" size={18} color={palette.textMuted} />
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={closeSheet}>
        <KeyboardAvoidingView
          behavior="padding"
          style={{ flex: 1 }}
        >
          <Pressable style={styles.backdrop} onPress={closeSheet}>
            <Pressable style={[styles.sheet, { backgroundColor: palette.bg, borderColor: palette.border }]} onPress={() => {}}>
              <View style={styles.sheetHeader}>
                <AppText variant="h2">{label || 'Select'}</AppText>
                <Pressable onPress={closeSheet}>
                  <Ionicons name="close" size={24} color={palette.textMuted} />
                </Pressable>
              </View>

              {searchable ? (
                <View style={[styles.searchBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                  <Ionicons name="search-outline" size={18} color={palette.textMuted} />
                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search..."
                    placeholderTextColor={palette.textMuted}
                    style={[styles.searchInput, { color: palette.text }]}
                  />
                </View>
              ) : null}

              <FlatList
                data={filtered}
                keyExtractor={(item, i) => `${item.value}-${i}`}
                style={{ maxHeight: 300 }}
                keyboardShouldPersistTaps="handled"
                ListEmptyComponent={
                  <AppText variant="caption" style={[styles.empty, { color: palette.textMuted }]}>
                    No options found
                  </AppText>
                }
                renderItem={({ item }) => {
                  const active = item.value === value;
                  return (
                    <Pressable
                      onPress={() => handleSelect(item)}
                      style={[styles.option, active && { backgroundColor: palette.surfaceAlt }]}
                    >
                      <View style={styles.optionLeft}>
                        {item.icon ? (
                          <Ionicons
                            name={item.icon}
                            size={18}
                            color={active ? palette.primary : palette.textMuted}
                            style={{ marginRight: 10 }}
                          />
                        ) : null}
                        <AppText
                          style={[
                            styles.optionText,
                            { color: active ? palette.primary : palette.text },
                            active && styles.optionTextActive,
                          ]}
                        >
                          {item.label}
                        </AppText>
                      </View>
                      {active ? <Ionicons name="checkmark" size={18} color={palette.primary} /> : null}
                    </Pressable>
                  );
                }}
                ListFooterComponent={
                  onAddNew ? (
                    addingMode ? (
                      <View style={[styles.addBox, { backgroundColor: palette.surface, borderColor: palette.primary }]}>
                        <TextInput
                          value={newItemText}
                          onChangeText={setNewItemText}
                          onSubmitEditing={handleConfirmAdd}
                          placeholder={`Enter ${label ? label.toLowerCase() : 'item'} name...`}
                          placeholderTextColor={palette.textMuted}
                          autoFocus
                          style={[styles.addInput, { color: palette.text }]}
                        />
                        <Pressable
                          onPress={() => {
                            setAddingMode(false);
                            setNewItemText('');
                          }}
                          style={styles.addCancelBtn}
                        >
                          <Ionicons name="close" size={18} color={palette.textMuted} />
                        </Pressable>
                        <Pressable
                          onPress={handleConfirmAdd}
                          disabled={addingLoading}
                          style={[styles.addSaveBtn, { backgroundColor: palette.primary }]}
                        >
                          {addingLoading ? (
                            <ActivityIndicator size="small" color={palette.bg} />
                          ) : (
                            <AppText variant="caption" style={[styles.addSaveText, { color: palette.bg }]}>Add</AppText>
                          )}
                        </Pressable>
                      </View>
                    ) : (
                      <Pressable
                        onPress={() => {
                          setAddingMode(true);
                          if (query.trim()) setNewItemText(query.trim());
                        }}
                        style={[
                          styles.addTrigger,
                          {
                            borderColor: palette.primary,
                            backgroundColor: `${palette.primary}14`,
                          },
                        ]}
                      >
                        <Ionicons name="add-circle-outline" size={20} color={palette.primary} />
                        <AppText style={[styles.addTriggerText, { color: palette.primary }]}>{addButtonLabel}</AppText>
                      </Pressable>
                    )
                  ) : null
                }
              />
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 12,
  },
  label: {
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: 6,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  triggerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  triggerText: {
    color: colors.text,
    fontSize: 14,
  },
  placeholder: {
    color: colors.textMuted,
  },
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
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    marginBottom: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    paddingVertical: 10,
    fontSize: 14,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    marginBottom: 4,
  },
  optionActive: {
    backgroundColor: colors.surfaceAlt,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionText: {
    color: colors.text,
    fontSize: 14,
  },
  optionTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  empty: {
    textAlign: 'center',
    paddingVertical: 18,
  },
  addTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: 'rgba(242, 185, 59, 0.08)',
  },
  addTriggerText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  addBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    padding: 8,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  addInput: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  addCancelBtn: {
    padding: 6,
  },
  addSaveBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 52,
    alignItems: 'center',
  },
  addSaveText: {
    color: colors.bg,
    fontWeight: '700',
  },
});
