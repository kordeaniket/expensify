import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from '../common/AppText';
import { colors, radius } from '../../theme';
import { formatCurrency, formatDate } from '../../utils/format';

const accents = [colors.accentOrange, colors.accentTeal, colors.accentPurple];

export default React.memo(function TransactionItem({ item, index = 0 }) {
  const initial = (item.title || '?')[0].toUpperCase();
  return (
    <View style={styles.row}>
      <View style={styles.avatar}><AppText style={{ color: '#000', fontWeight: '700' }}>{initial}</AppText></View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <AppText style={{ fontWeight: '600' }}>{item.title}</AppText>
        <AppText variant="caption">{formatDate(item.date)}</AppText>
      </View>
      <View style={styles.amount}>
        <AppText variant="caption" style={{ color: item.type === 'income' ? colors.success : colors.text }}>
          {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
        </AppText>
      </View>
      <View style={[styles.stripe, { backgroundColor: accents[index % 3] }]} />
    </View>
  );
});
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, padding: 12, marginBottom: 12, overflow: 'hidden' },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  amount: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 8, marginRight: 12 },
  stripe: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 8 },
});
