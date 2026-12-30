import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrency as formatINR } from '../../utils/format';
import { radius } from '../../theme';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatTradeDate(val) {
  if (!val) return '';
  const s = String(val).trim();
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    const mon = MONTHS_SHORT[Number(m) - 1] || m;
    return `${d} ${mon} ${y}`;
  }
  const parsed = new Date(s);
  if (Number.isNaN(parsed.getTime())) return s;
  const dd = String(parsed.getDate()).padStart(2, '0');
  const mon = MONTHS_SHORT[parsed.getMonth()] || '';
  return `${dd} ${mon} ${parsed.getFullYear()}`;
}

function formatTradeTime(val) {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  let hours = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${mins} ${ampm}`;
}

export default function TradeCard({ item, onCloseTrade, onEdit, onDelete }) {
  const { colors: palette } = useThemeMode();
  const isBuy = item.direction === 'BUY';
  const isClosed = item.status === 'Closed';
  const netPnl = Number(item.netPnl) || 0;
  const pnlColor = !isClosed ? palette.primary : netPnl > 0 ? palette.success : netPnl < 0 ? palette.danger : palette.textMuted;
  const dirColor = isBuy ? palette.success : palette.danger;

  const entryLabel = formatTradeDate(item.entryDate);
  const exitLabel = formatTradeDate(item.exitDate);
  const showRange = isClosed && exitLabel && exitLabel !== entryLabel;
  const timeLabel = formatTradeTime(item.createdAt);

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <View style={[styles.accentBar, { backgroundColor: pnlColor }]} />

      <View style={styles.body}>
        {/* Header Row */}
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <View style={styles.symbolRow}>
              <AppText style={[styles.symbol, { color: palette.text }]} numberOfLines={1}>
                {item.symbol}
              </AppText>
              <View style={[styles.dirBadge, { backgroundColor: `${dirColor}1C` }]}>
                <AppText variant="caption" style={[styles.dirText, { color: dirColor }]}>
                  {item.direction}
                </AppText>
              </View>
              <View style={[styles.metaChip, { backgroundColor: palette.surfaceAlt }]}>
                <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10, fontWeight: '700' }}>
                  {item.exchange}
                </AppText>
              </View>
              {item.isPaper ? (
                <View style={[styles.metaChip, { backgroundColor: `${palette.accentPurple}22` }]}>
                  <AppText variant="caption" style={{ color: palette.accentPurple, fontSize: 9.5, fontWeight: '800' }}>
                    PAPER
                  </AppText>
                </View>
              ) : null}
            </View>

            <View style={styles.badgeRow}>
              <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }}>
                {item.segment} • {item.tradeType}
              </AppText>
              {item.broker ? (
                <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }}>
                  • {item.broker}
                </AppText>
              ) : null}
            </View>
          </View>

          <View style={styles.pnlCol}>
            {isClosed ? (
              <>
                <AppText style={[styles.pnlText, { color: pnlColor }]}>
                  {netPnl >= 0 ? '+' : ''}
                  {formatINR(netPnl)}
                </AppText>
                <AppText variant="caption" style={{ color: pnlColor, fontSize: 10.5, fontWeight: '700' }}>
                  {item.roiPercent >= 0 ? '+' : ''}
                  {item.roiPercent || 0}%
                </AppText>
              </>
            ) : (
              <View style={[styles.openBadge, { backgroundColor: `${palette.primary}1C` }]}>
                <AppText variant="caption" style={{ color: palette.primary, fontSize: 10.5, fontWeight: '700' }}>
                  OPEN
                </AppText>
              </View>
            )}
          </View>
        </View>

        {/* Price Grid */}
        <View style={[styles.priceBox, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
          <View style={styles.priceCell}>
            <AppText variant="caption" style={[styles.priceLabel, { color: palette.textMuted }]}>QTY</AppText>
            <AppText style={[styles.priceVal, { color: palette.text }]}>{item.quantity}</AppText>
          </View>
          <View style={styles.priceCell}>
            <AppText variant="caption" style={[styles.priceLabel, { color: palette.textMuted }]}>ENTRY</AppText>
            <AppText style={[styles.priceVal, { color: palette.text }]}>₹{item.entryPrice}</AppText>
          </View>
          <View style={styles.priceCell}>
            <AppText variant="caption" style={[styles.priceLabel, { color: palette.textMuted }]}>
              {isClosed ? 'EXIT' : 'SL / TGT'}
            </AppText>
            <AppText style={[styles.priceVal, { color: palette.text }]}>
              {isClosed
                ? `₹${item.exitPrice}`
                : item.stopLoss || item.targetPrice
                  ? `${item.stopLoss || '-'} / ${item.targetPrice || '-'}`
                  : '-'}
            </AppText>
          </View>
          <View style={styles.priceCell}>
            <AppText variant="caption" style={[styles.priceLabel, { color: palette.textMuted }]}>CHARGES</AppText>
            <AppText style={[styles.priceVal, { color: palette.text }]}>₹{item.brokerage || 0}</AppText>
          </View>
        </View>

        {/* Tags */}
        <View style={styles.tagsRow}>
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={12} color={palette.textMuted} />
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11, fontWeight: '600' }}>
              {showRange ? `${entryLabel} → ${exitLabel}` : entryLabel}
              {!showRange && timeLabel ? ` • ${timeLabel}` : ''}
            </AppText>
          </View>
          {item.strategy ? (
            <View style={[styles.tagChip, { backgroundColor: `${palette.accentTeal}1A` }]}>
              <AppText variant="caption" style={{ color: palette.accentTeal, fontSize: 10.5, fontWeight: '700' }}>
                {item.strategy}
              </AppText>
            </View>
          ) : null}
          {item.emotion ? (
            <View style={[styles.tagChip, { backgroundColor: `${palette.accentPurple}1A` }]}>
              <AppText variant="caption" style={{ color: palette.accentPurple, fontSize: 10.5, fontWeight: '700' }}>
                {item.emotion}
              </AppText>
            </View>
          ) : null}
        </View>

        {item.mistake ? (
          <AppText variant="caption" style={{ color: palette.danger, marginTop: 4, fontSize: 11 }}>
            Mistake: {item.mistake}
          </AppText>
        ) : null}

        {/* Footer Actions */}
        <View style={[styles.footer, { borderTopColor: palette.border }]}>
          <View style={{ flex: 1 }}>
            {!isClosed ? (
              <Pressable
                onPress={() => onCloseTrade?.(item)}
                style={[styles.closeBtn, { backgroundColor: `${palette.primary}1F`, borderColor: `${palette.primary}44` }]}
              >
                <Ionicons name="checkmark-done-outline" size={14} color={palette.primary} />
                <AppText variant="caption" style={{ color: palette.primary, fontWeight: '700' }}>
                  Close Position
                </AppText>
              </Pressable>
            ) : (
              <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }}>
                Invested: {formatINR(item.investedValue || 0)}
                {item.riskReward > 0 ? ` • R:R 1:${item.riskReward}` : ''}
              </AppText>
            )}
          </View>
          <View style={styles.actions}>
            <Pressable onPress={() => onEdit?.(item)} hitSlop={6} style={styles.iconBtn}>
              <Ionicons name="create-outline" size={18} color={palette.textMuted} />
            </Pressable>
            <Pressable onPress={() => onDelete?.(item)} hitSlop={6} style={styles.iconBtn}>
              <Ionicons name="trash-outline" size={18} color={palette.danger} />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 11,
  },
  accentBar: {
    width: 4,
  },
  body: {
    flex: 1,
    padding: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  symbolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  symbol: {
    fontSize: 15.5,
    fontWeight: '800',
  },
  dirBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  dirText: {
    fontSize: 10,
    fontWeight: '800',
  },
  metaChip: {
    borderRadius: radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 3,
  },
  pnlCol: {
    alignItems: 'flex-end',
  },
  pnlText: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  openBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  priceBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 9,
  },
  priceCell: {
    flex: 1,
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  priceVal: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tagChip: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    marginTop: 9,
    paddingTop: 8,
  },
  closeBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    padding: 4,
  },
});
