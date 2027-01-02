import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppText from '../common/AppText';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrencyExact, formatDate } from '../../utils/format';

export default React.memo(function TransactionItem({ item, index = 0, showDivider = false }) {
  const { colors: palette } = useThemeMode();
  const isIncome = item.type === 'income';
  const tint = isIncome ? palette.success : palette.danger;

  return (
    <View
      style={[
        styles.row,
        showDivider && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: `${tint}18` }]}>
        <Ionicons name={isIncome ? 'arrow-down-outline' : 'arrow-up-outline'} size={16} color={tint} />
      </View>

      <View style={styles.mid}>
        <AppText style={[styles.title, { color: palette.text }]} numberOfLines={1}>
          {item.title || item.category || (isIncome ? 'Income' : 'Expense')}
        </AppText>
        <AppText variant="caption" style={[styles.meta, { color: palette.textMuted }]} numberOfLines={1}>
          {formatDate(item.date)}
          {item.category && item.title && item.category !== item.title ? ` • ${item.category}` : ''}
        </AppText>
      </View>

      <AppText style={[styles.amount, { color: tint }]} numberOfLines={1}>
        {isIncome ? '+' : '-'}{formatCurrencyExact(item.amount)}
      </AppText>
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mid: {
    flex: 1,
    gap: 1,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  meta: {
    fontSize: 11,
  },
  amount: {
    fontSize: 13.5,
    fontWeight: '800',
  },
});
