import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, ScalePressable } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrencyExact, formatDate } from '../../utils/format';
import { colors, radius } from '../../theme';

export default function LoanClientCard({
  client,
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
  const rateSuffix = client.rateType === 'yearly' ? '/ yr' : '/ mo';
  const repaidPct =
    client.totalPrincipalGiven > 0
      ? Math.min(100, Math.round((client.totalPrincipalReturned / client.totalPrincipalGiven) * 100))
      : 0;

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border, borderLeftColor: accent }]}>
      <View style={styles.topRow}>
        <View style={styles.titleWrap}>
          <View style={[styles.avatar, { backgroundColor: `${accent}20` }]}>
            <Ionicons name="person-outline" size={16} color={accent} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.nameRow}>
              <AppText style={styles.name} numberOfLines={1}>{client.clientName}</AppText>
              <View style={styles.ratePill}>
                <AppText variant="caption" style={styles.rateText}>
                  {client.interestRate}% {rateSuffix}
                </AppText>
              </View>
              <View style={[styles.statusPill, { backgroundColor: `${accent}20` }]}>
                <AppText variant="caption" style={{ color: accent, fontWeight: '700', fontSize: 10 }}>
                  {client.status}
                </AppText>
              </View>
            </View>
            <AppText variant="caption" style={styles.subMeta} numberOfLines={1}>
              {client.mobile ? `${client.mobile} • ` : ''}Since {formatDate(client.startDate)} • ~{formatCurrencyExact(client.monthlyInterestAmount)}/mo
            </AppText>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable onPress={() => onEdit(client)} style={styles.iconBtn}>
            <Ionicons name="create-outline" size={16} color={colors.textMuted} />
          </Pressable>
          <Pressable onPress={() => onDelete(client)} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={16} color={colors.danger} />
          </Pressable>
        </View>
      </View>

      <View style={styles.metricsGrid}>
        <View style={[styles.metricBox, { backgroundColor: palette.surfaceAlt }]}>
          <AppText variant="caption" style={styles.metricLabel}>Given</AppText>
          <AppText style={[styles.metricVal, { color: palette.text }]} numberOfLines={1}>
            {formatCurrencyExact(client.totalPrincipalGiven)}
          </AppText>
        </View>
        <View style={[styles.metricBox, { backgroundColor: palette.surfaceAlt }]}>
          <AppText variant="caption" style={styles.metricLabel}>Int. Earned</AppText>
          <AppText style={[styles.metricVal, { color: palette.success }]} numberOfLines={1}>
            {formatCurrencyExact(client.totalInterestEarned)}
          </AppText>
        </View>
        <View style={[styles.metricBox, { backgroundColor: palette.surfaceAlt }]}>
          <AppText variant="caption" style={styles.metricLabel}>Pend. Prin.</AppText>
          <AppText style={[styles.metricVal, { color: palette.accentOrange }]} numberOfLines={1}>
            {formatCurrencyExact(client.pendingPrincipal)}
          </AppText>
        </View>
        <View style={[styles.metricBox, { backgroundColor: palette.surfaceAlt }]}>
          <AppText variant="caption" style={styles.metricLabel}>Pend. Int.</AppText>
          <AppText style={[styles.metricVal, { color: palette.danger }]} numberOfLines={1}>
            {formatCurrencyExact(client.pendingInterest)}
          </AppText>
        </View>
      </View>

      <View style={styles.progressRow}>
        <View style={[styles.progressTrack, { backgroundColor: palette.surfaceAlt }]}>
          <View style={[styles.progressFill, { width: `${Math.max(repaidPct, 2)}%`, backgroundColor: accent }]} />
        </View>
        <AppText variant="caption" style={styles.progressLabel}>{repaidPct}% repaid</AppText>
      </View>

      <View style={[styles.quickActions, { borderTopColor: palette.border }]}>
        <ScalePressable
          onPress={() => onCollectInterest(client)}
          style={[styles.quickBtn, { borderColor: `${colors.success}55`, backgroundColor: 'rgba(61, 220, 151, 0.12)' }]}
        >
          <AppText variant="caption" style={[styles.quickText, { color: colors.success }]}>Interest</AppText>
        </ScalePressable>

        <ScalePressable
          onPress={() => onCollectPrincipal(client)}
          style={[styles.quickBtn, { borderColor: `${colors.accentTeal}55`, backgroundColor: 'rgba(22, 197, 216, 0.12)' }]}
        >
          <AppText variant="caption" style={[styles.quickText, { color: colors.accentTeal }]}>Principal</AppText>
        </ScalePressable>

        <ScalePressable
          onPress={() => onGiveMore(client)}
          style={[styles.quickBtn, { borderColor: `${colors.accentOrange}55`, backgroundColor: 'rgba(242, 107, 58, 0.12)' }]}
        >
          <AppText variant="caption" style={[styles.quickText, { color: colors.accentOrange }]}>Give More</AppText>
        </ScalePressable>

        <ScalePressable
          onPress={() => onOpenLedger(client)}
          style={[styles.quickBtn, { borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}
        >
          <AppText variant="caption" style={[styles.quickText, { color: palette.primary }]}>Ledger</AppText>
        </ScalePressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderRadius: radius.md,
    padding: 11,
    marginBottom: 9,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 6,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 2,
  },
  name: {
    fontSize: 14.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  subMeta: {
    fontSize: 11,
  },
  ratePill: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
  },
  rateText: {
    color: colors.accentTeal,
    fontSize: 10,
    fontWeight: '700',
  },
  statusPill: {
    borderRadius: radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
  },
  actions: {
    flexDirection: 'row',
    gap: 4,
  },
  iconBtn: {
    padding: 3,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  metricBox: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    paddingVertical: 6,
    paddingHorizontal: 6,
  },
  metricLabel: {
    fontSize: 10,
  },
  metricVal: {
    fontSize: 11.5,
    fontWeight: '700',
    marginTop: 2,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  quickBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 4,
  },
  quickText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
