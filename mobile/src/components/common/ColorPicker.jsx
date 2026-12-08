import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const THEME_COLORS = [
  '#F43F5E',
  '#F26B3A',
  '#F2B93B',
  '#3DDC97',
  '#16C5D8',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
];

export default function ColorPicker({ value, onChange }) {
  return (
    <View style={styles.row}>
      {THEME_COLORS.map((hex) => {
        const selected = value === hex;
        return (
          <Pressable
            key={hex}
            onPress={() => onChange(hex)}
            style={[styles.swatch, { backgroundColor: hex }, selected && styles.selected]}
          >
            {selected && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  swatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: {
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
});
