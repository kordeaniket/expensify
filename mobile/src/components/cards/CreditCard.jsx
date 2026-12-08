import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AppText from '../common/AppText';
import { colors, radius } from '../../theme';

export default React.memo(function CreditCard({ card }) {
  return (
    <LinearGradient colors={colors.cardGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      <View style={styles.chip} />
      <AppText style={styles.number}>•••• •••• •••• {card.last4}</AppText>
      <View style={styles.row}>
        <View>
          <AppText variant="caption" style={{ color: '#fff' }}>{card.expiry}</AppText>
          <AppText style={{ letterSpacing: 1 }}>{(card.holderName || '').toUpperCase()}</AppText>
        </View>
        <View style={styles.logo}><View style={[styles.dot, { backgroundColor: '#F2B93B' }]} /><View style={[styles.dot, { backgroundColor: '#E04060', marginLeft: -12 }]} /></View>
      </View>
    </LinearGradient>
  );
});
const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: 20, height: 180, justifyContent: 'space-between' },
  chip: { width: 48, height: 34, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.7)' },
  number: { fontSize: 20, letterSpacing: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  logo: { flexDirection: 'row' },
  dot: { width: 34, height: 34, borderRadius: 17, opacity: 0.9 },
});
