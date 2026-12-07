import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AppText from './AppText';
import { colors, radius } from '../../theme';

// Daily | Monthly | Yearly pills
export default function SegmentPills({ options, active, onChange }) {
  return (
    <View style={styles.row}>
      {options.map((o) => {
        const on = o.key === active;
        const Wrap = on ? LinearGradient : View;
        return (
          <Pressable key={o.key} onPress={() => onChange(o.key)} style={{ flex: 1 }}>
            <Wrap {...(on ? { colors: colors.fabGradient, start: { x: 0, y: 0 }, end: { x: 1, y: 1 } } : {})} style={styles.pill}>
              <AppText variant="caption" style={{ color: on ? '#fff' : colors.text }}>{o.label}</AppText>
            </Wrap>
          </Pressable>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4 },
  pill: { paddingVertical: 10, borderRadius: radius.pill, alignItems: 'center' },
});
