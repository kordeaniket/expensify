import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrency as formatINR } from '../../utils/format';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatTradeDate(val) {
  if (!val) return '';
  const s = String(val).trim();
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return `${d} ${MONTHS_SHORT[Number(m) - 1] || m} ${y}`;
  }
  const parsed = new Date(s);
  if (Number.isNaN(parsed.getTime())) return s;
  return `${String(parsed.getDate()).padStart(2, '0')} ${MONTHS_SHORT[parsed.getMonth()] || ''} ${parsed.getFullYear()}`;
}

export default function TradeCard({ item, onCloseTrade, onEdit, onDelete }) {
  const { colors: palette } = useThemeMode();
  const isClosed = item.status === 'Closed';
  const netPnl = Number(item.netPnl) || 0;
  const pnlColor = !isClosed ? palette.primary : netPnl > 0 ? palette.success : netPnl < 0 ? palette.danger : palette.textMuted;

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          borderLeftColor: pnlColor,
        },
      ]}
    >
      <View style={styles.mid}>
        <View style={styles.titleRow}>
          <AppText style={[styles.symbol, { color: palette.text }]} numberOfLines={1}>
            {item.symbol}
          </AppText>
          <AppText
            variant="caption"
            style={{ color: item.direction === 'BUY' ? palette.success : palette.danger, fontSize: 10, fontWeight: '800' }}
          >
            {item.direction}
          </AppText>
          {item.isPaper ? (
            <AppText variant="caption" style={{ color: palette.accentPurple, fontSize: 9.5, fontWeight: '800' }}>
              PAPER
            </AppText>
          ) : null}
        </View>
        <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }} numberOfLines={1}>
          {item.quantity}q • ₹{item.entryPrice}{isClosed ? `→₹${item.exitPrice}` : ''} • {formatTradeDate(item.entryDate)}
        </AppText>
      </View>

      <View style={styles.right}>
        {isClosed ? (
          <AppText style={[styles.pnl, { color: pnlColor }]} numberOfLines={1}>
            {netPnl >= 0 ? '+' : ''}{formatINR(netPnl)}
          </AppText>
        ) : (
          <Pressable
            onPress={() => onCloseTrade?.(item)}
            hitSlop={6}
            style={[styles.closeChip, { backgroundColor: `${palette.primary}1E` }]}
          >
            <AppText variant="caption" style={{ color: palette.primary, fontSize: 10, fontWeight: '800' }}>
              Close
            </AppText>
          </Pressable>
        )}
        <View style={styles.actions}>
          <Pressable onPress={() => onEdit?.(item)} hitSlop={6} style={styles.iconBtn}>
            <Ionicons name="create-outline" size={15} color={palette.textMuted} />
          </Pressable>
          <Pressable onPress={() => onDelete?.(item)} hitSlop={6} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={15} color={palette.danger} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderLeftWidth: 3.5,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 11,
    marginBottom: 7,
    gap: 10,
  },
  mid: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  symbol: {
    fontSize: 14,
    fontWeight: '800',
    flexShrink: 1,
  },
  right: {
    alignItems: 'flex-end',
    gap: 3,
  },
  pnl: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  closeChip: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    padding: 2,
  },
});
