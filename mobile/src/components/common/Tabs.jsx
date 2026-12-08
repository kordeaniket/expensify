import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import AppText from './AppText';
import { colors } from '../../theme';

// Underlined tabs (Statistics | Savings plan, Income | Expense, Cards)
export default function Tabs({ tabs, active, onChange }) {
  return (
    <View style={styles.row}>
      {tabs.map((t) => {
        const on = t.key === active;
        return (
          <Pressable key={t.key} onPress={() => onChange(t.key)} style={[styles.tab, on && styles.on]}>
            <AppText style={{ color: on ? colors.primary : colors.text }}>{t.label}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10 },
  on: { borderBottomWidth: 2, borderBottomColor: colors.primary },
});
