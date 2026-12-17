import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Button } from '../common';
import { formatCurrencyExact, formatDate } from '../../utils/format';
import { colors, radius } from '../../theme';

export default function LoanClientCard({ client, onOpenLedger, onEdit, onDelete }) {
  const isSettled = client.status === 'Settled';
  const accent = isSettled ? colors.success : colors.primary;
  const rateSuffix = client.rateType === 'yearly' ? '/ yr' : '/ mo';

  return (
    <View style={[styles.card, { borderLeftColor: accent }]}>
      <View style={styles.topRow}>
        <View style={styles.titleWrap}>
          <View style={[styles.avatar, { backgroundColor: `${accent}20` }]}>
            <Ionicons name="person-outline" size={20} color={accent} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText style={styles.name} numberOfLines={1}>{client.clientName}</AppText>
            <View style={styles.badgeRow}>
              <View style={styles.ratePill}>
                <AppText variant="caption" style={styles.rateText}>
                  {client.interestRate}% {rateSuffix}
                </AppText>
              </View>
              <View style={[styles.statusPill, { backgroundColor: `${accent}20` }]}>
                <AppText variant="caption" style={{ color: accent, fontWeight: '700', fontSize: 11 }}>
                  {client.status}
                </AppText>
              </View>
              {client.mobile ? (
                <AppText variant="caption" style={{ marginLeft: 2 }}>{client.mobile}</AppText>
              ) : null}
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable onPress={() => onEdit(client)} style={styles.iconBtn}>
            <Ionicons name="create-outline" size={18} color={colors.textMuted} />
          </Pressable>
          <Pressable onPress={() => onDelete(client)} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
          </Pressable>
        </View>
      </View>

      <View style={styles.metricsGrid}>
        <View style={styles.metricBox}>
          <AppText variant="caption">Money Given</AppText>
          <AppText style={styles.metricVal}>
            {formatCurrencyExact(client.totalPrincipalGiven)}
          </AppText>
        </View>
        <View style={styles.metricBox}>
          <AppText variant="caption">Interest Earned</AppText>
          <AppText style={[styles.metricVal, { color: colors.success }]}>
            {formatCurrencyExact(client.totalInterestEarned)}
          </AppText>
        </View>
        <View style={styles.metricBox}>
          <AppText variant="caption">Pending Principal</AppText>
          <AppText style={[styles.metricVal, { color: colors.accentOrange }]}>
            {formatCurrencyExact(client.pendingPrincipal)}
          </AppText>
        </View>
        <View style={styles.metricBox}>
          <AppText variant="caption">Pending Interest</AppText>
          <AppText style={[styles.metricVal, { color: colors.danger }]}>
            {formatCurrencyExact(client.pendingInterest)}
          </AppText>
        </View>
      </View>

      <View style={styles.footerRow}>
        <View>
          <AppText variant="caption">
            Since {formatDate(client.startDate)} • ~{formatCurrencyExact(client.monthlyInterestAmount)}/mo
          </AppText>
        </View>
        <Button
          title="Ledger"
          size="sm"
          icon="book-outline"
          onPress={() => onOpenLedger(client)}
        />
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
    padding: 14,
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  ratePill: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  rateText: {
    color: colors.accentTeal,
    fontSize: 11,
    fontWeight: '700',
  },
  statusPill: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    padding: 4,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  metricBox: {
    width: '48.5%',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    padding: 10,
  },
  metricVal: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 3,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
  },
});
