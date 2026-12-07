import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AppText from './AppText';
import { colors, radius } from '../../theme';

export default function Button({ title, onPress, loading, style }) {
  return (
    <Pressable onPress={onPress} disabled={loading} style={style}>
      <LinearGradient colors={colors.fabGradient} style={styles.btn}>
        <AppText style={styles.txt}>{loading ? 'Please wait…' : title}</AppText>
      </LinearGradient>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  btn: { paddingVertical: 14, borderRadius: radius.pill, alignItems: 'center' },
  txt: { fontWeight: '700' },
});
