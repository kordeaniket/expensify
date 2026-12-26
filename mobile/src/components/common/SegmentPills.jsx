import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AppText from './AppText';
import { useThemeMode } from '../../context/ThemeContext';
import { colors, radius } from '../../theme';

// Daily | Monthly | Yearly pills
export default function SegmentPills({ options, active, onChange }) {
  const { colors: palette } = useThemeMode();
  return (
    <View style={styles.row}>
      {options.map((o) => {
        const on = o.key === active;
        const Wrap = on ? LinearGradient : View;
        return (
          <Pressable key={o.key} onPress={() => onChange(o.key)} style={{ flex: 1 }}>
            <Wrap
              {...(on ? { colors: palette.fabGradient, start: { x: 0, y: 0 }, end: { x: 1, y: 1 } } : {})}
              style={[styles.pill, !on && { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border }]}
            >
              <AppText variant="caption" style={{ color: on ? '#fff' : palette.text, fontWeight: on ? '700' : '600' }}>
                {o.label}
              </AppText>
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
