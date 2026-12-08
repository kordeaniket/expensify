import React, { useState, useMemo } from 'react';
import { View, Modal, Pressable, FlatList, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppText from './AppText';
import { colors, radius } from '../../theme';

export default function Dropdown({
  label,
  value,
  options = [],
  onChange,
  placeholder = 'Select an option',
  searchable = false,
  containerStyle,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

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

  const handleSelect = (item) => {
    onChange(item.value);
    setOpen(false);
    setQuery('');
  };

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? (
        <AppText variant="caption" style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <Pressable onPress={() => setOpen(true)} style={styles.trigger}>
        <View style={styles.triggerLeft}>
          {selectedItem?.icon ? (
            <Ionicons
              name={selectedItem.icon}
              size={18}
              color={selectedItem.color || colors.primary}
              style={{ marginRight: 10 }}
            />
          ) : null}
          <AppText style={[styles.triggerText, !selectedItem && styles.placeholder]}>
            {selectedItem ? selectedItem.label : placeholder}
          </AppText>
        </View>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.sheetHeader}>
              <AppText variant="h2">{label || 'Select'}</AppText>
              <Pressable onPress={() => setOpen(false)}>
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </Pressable>
            </View>

            {searchable ? (
              <View style={styles.searchBox}>
                <Ionicons name="search-outline" size={18} color={colors.textMuted} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search..."
                  placeholderTextColor={colors.textMuted}
                  style={styles.searchInput}
                />
              </View>
            ) : null}

            <FlatList
              data={filtered}
              keyExtractor={(item, i) => `${item.value}-${i}`}
              style={{ maxHeight: 340 }}
              ListEmptyComponent={
                <AppText variant="caption" style={styles.empty}>
                  No options found
                </AppText>
              }
              renderItem={({ item }) => {
                const active = item.value === value;
                return (
                  <Pressable
                    onPress={() => handleSelect(item)}
                    style={[styles.option, active && styles.optionActive]}
                  >
                    <View style={styles.optionLeft}>
                      {item.icon ? (
                        <Ionicons
                          name={item.icon}
                          size={18}
                          color={active ? colors.primary : colors.textMuted}
                          style={{ marginRight: 10 }}
                        />
                      ) : null}
                      <AppText style={[styles.optionText, active && styles.optionTextActive]}>
                        {item.label}
                      </AppText>
                    </View>
                    {active ? <Ionicons name="checkmark" size={18} color={colors.primary} /> : null}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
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
    paddingVertical: 20,
  },
});
