import React, { useMemo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { getMonthlyInterestStatus } from './LoanClientDetailsModal';
import { formatCurrency } from '../../utils/format';
import { radius } from '../../theme';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'C';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function LoanClientCard({
  client,
  onView,
  onCollectInterest,
  onCollectPrincipal,
  onGiveMore,
  onOpenLedger,
  onEdit,
  onDelete,
}) {
  const { colors: palette } = useThemeMode();
  const isSettled = client.status === 'Settled';
  const accent = isSettled ? palette.success : palette.primary;
  const rateSuffix = client.rateType === 'yearly' ? '/yr' : '/mo';
  const initials = getInitials(client.clientName);
  const monthStatus = useMemo(() => getMonthlyInterestStatus(client), [client]);
  const monthColor = monthStatus.paid ? palette.success : palette.danger;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          borderLeftColor: accent,
        },
      ]}
    >
      {/* Header Row */}
      <View style={styles.topRow}>
        <View style={[styles.avatar, { backgroundColor: `${accent}1C` }]}>
          <AppText style={[styles.avatarText, { color: accent }]}>{initials}</AppText>
        </View>

        <View style={styles.titleCol}>
          <View style={styles.nameRow}>
            <AppText style={[styles.name, { color: palette.text }]} numberOfLines={1}>
              {client.clientName}
            </AppText>
            <View style={[styles.ratePill, { backgroundColor: `${palette.accentTeal}18` }]}>
              <AppText variant="caption" style={[styles.rateText, { color: palette.accentTeal }]}>
                {client.interestRate}%{rateSuffix}
              </AppText>
            </View>
          </View>
          <View style={styles.subBadgeRow}>
            {!isSettled ? (
              <View style={[styles.monthPill, { backgroundColor: `${monthColor}18` }]}>
                <Ionicons
                  name={monthStatus.paid ? 'checkmark-circle' : 'alert-circle'}
                  size={10.5}
                  color={monthColor}
                />
                <AppText variant="caption" style={{ color: monthColor, fontSize: 10, fontWeight: '800' }}>
                  {monthStatus.paid
                    ? `This Mo: Paid ${formatCurrency(monthStatus.amount)}`
                    : 'This Mo: Int. Due'}
                </AppText>
              </View>
            ) : (
              <View style={[styles.monthPill, { backgroundColor: `${palette.success}18` }]}>
                <AppText variant="caption" style={{ color: palette.success, fontSize: 10, fontWeight: '800' }}>
                  Settled
                </AppText>
              </View>
            )}
            {client.mobile ? (
              <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10.5 }} numberOfLines={1}>
                {client.mobile}
              </AppText>
            ) : null}
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable onPress={() => onView?.(client)} hitSlop={6} style={styles.iconBtn}>
            <Ionicons name="eye-outline" size={17} color={palette.accentTeal} />
          </Pressable>
          <Pressable onPress={() => onEdit(client)} hitSlop={6} style={styles.iconBtn}>
            <Ionicons name="create-outline" size={16} color={palette.textMuted} />
          </Pressable>
          <Pressable onPress={() => onDelete(client)} hitSlop={6} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={16} color={palette.danger} />
          </Pressable>
        </View>
      </View>

      {/* Compact 3-Column Metrics Strip */}
      <View style={[styles.metricsRow, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
        <View style={styles.metricCell}>
          <AppText variant="caption" style={[styles.metricLabel, { color: palette.textMuted }]}>GIVEN</AppText>
          <AppText style={[styles.metricVal, { color: palette.text }]} numberOfLines={1}>
            {formatCurrency(client.totalPrincipalGiven)}
          </AppText>
        </View>

        <View style={[styles.metricSep, { backgroundColor: palette.border }]} />

        <View style={styles.metricCell}>
          <AppText variant="caption" style={[styles.metricLabel, { color: palette.textMuted }]}>PENDING</AppText>
          <AppText
            style={[styles.metricVal, { color: isSettled ? palette.success : palette.accentOrange }]}
            numberOfLines={1}
          >
            {formatCurrency(client.pendingPrincipal)}
          </AppText>
        </View>

        <View style={[styles.metricSep, { backgroundColor: palette.border }]} />

        <View style={styles.metricCell}>
          <AppText variant="caption" style={[styles.metricLabel, { color: palette.textMuted }]}>INT. EARNED</AppText>
          <AppText style={[styles.metricVal, { color: palette.success }]} numberOfLines={1}>
            {formatCurrency(client.totalInterestEarned)}
          </AppText>
        </View>
      </View>

      {/* Clean Action Pills */}
      <View style={styles.quickRow}>
        <Pressable
          onPress={() => onCollectInterest(client)}
          style={[styles.quickBtn, { backgroundColor: `${palette.success}16` }]}
        >
          <AppText variant="caption" style={[styles.quickText, { color: palette.success }]}>Interest</AppText>
        </Pressable>
        <Pressable
          onPress={() => onCollectPrincipal(client)}
          style={[styles.quickBtn, { backgroundColor: `${palette.accentTeal}16` }]}
        >
          <AppText variant="caption" style={[styles.quickText, { color: palette.accentTeal }]}>Principal</AppText>
        </Pressable>
        <Pressable
          onPress={() => onGiveMore(client)}
          style={[styles.quickBtn, { backgroundColor: `${palette.accentOrange}16` }]}
        >
          <AppText variant="caption" style={[styles.quickText, { color: palette.accentOrange }]}>Give More</AppText>
        </Pressable>
        <Pressable
          onPress={() => onOpenLedger(client)}
          style={[styles.quickBtn, { backgroundColor: `${palette.primary}18` }]}
        >
          <AppText variant="caption" style={[styles.quickText, { color: palette.primary }]}>Ledger</AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderLeftWidth: 3.5,
    borderRadius: 14,
    paddingHorizontal: 11,
    paddingVertical: 10,
    marginBottom: 9,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  titleCol: {
    flex: 1,
    gap: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
  },
  ratePill: {
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 1.5,
  },
  rateText: {
    fontSize: 10,
    fontWeight: '800',
  },
  subBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  monthPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
  },
  actions: {
    flexDirection: 'row',
    gap: 5,
  },
  iconBtn: {
    padding: 3,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    marginTop: 8,
    paddingVertical: 7,
    paddingHorizontal: 6,
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
  },
  metricSep: {
    width: 1,
    height: 24,
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  metricVal: {
    fontSize: 12,
    fontWeight: '800',
    marginTop: 1,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  quickBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
    paddingVertical: 6.5,
  },
  quickText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
});
