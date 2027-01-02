import React, { useMemo } from 'react';
import { Modal, View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Button } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrencyExact, formatDate } from '../../utils/format';
import { radius } from '../../theme';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'C';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getMonthlyInterestStatus(client) {
  if (!client) {
    return { paid: false, amount: 0, paidDate: null, lastPaidDate: null };
  }
  const now = new Date();
  const curMonth = now.getMonth();
  const curYear = now.getFullYear();

  let amount = 0;
  let paidDate = null;
  let lastPaidDate = null;

  const ledger = Array.isArray(client.ledger) ? client.ledger : [];
  for (const e of ledger) {
    if (e?.entryType !== 'interest_received') continue;
    const d = e.date ? new Date(e.date) : null;
    if (d && !Number.isNaN(d.getTime())) {
      if (!lastPaidDate || d > lastPaidDate) lastPaidDate = d;
      if (d.getMonth() === curMonth && d.getFullYear() === curYear) {
        amount += Number(e.amount) || 0;
        if (!paidDate || d > paidDate) paidDate = d;
      }
    }
  }

  // Prefer backend-computed fields when present
  const finalAmount =
    typeof client.thisMonthInterestPaid === 'number' && client.thisMonthInterestPaid > 0
      ? client.thisMonthInterestPaid
      : amount;
  const finalPaidDate = client.thisMonthInterestPaidDate || paidDate;
  const finalLastPaidDate = client.lastInterestPaidDate || lastPaidDate;
  const paid =
    typeof client.isThisMonthInterestPaid === 'boolean'
      ? client.isThisMonthInterestPaid
      : finalAmount > 0;

  return { paid, amount: finalAmount, paidDate: finalPaidDate, lastPaidDate: finalLastPaidDate };
}

function DetailRow({ icon, label, value, valueColor, palette }) {
  if (!value && value !== 0) return null;
  return (
    <View style={[styles.detailRow, { borderBottomColor: palette.border }]}>
      <View style={styles.detailLeft}>
        <Ionicons name={icon} size={15} color={palette.textMuted} />
        <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 12 }}>
          {label}
        </AppText>
      </View>
      <AppText
        style={[styles.detailValue, { color: valueColor || palette.text }]}
        numberOfLines={2}
      >
        {String(value)}
      </AppText>
    </View>
  );
}

export default function LoanClientDetailsModal({
  visible,
  client,
  onClose,
  onCollectInterest,
  onOpenLedger,
  onEdit,
}) {
  const { colors: palette } = useThemeMode();
  const monthStatus = useMemo(() => getMonthlyInterestStatus(client), [client]);

  if (!client) return null;

  const isSettled = client.status === 'Settled';
  const accent = isSettled ? palette.success : palette.primary;
  const rateSuffix = client.rateType === 'yearly' ? '/ year' : '/ month';
  const initials = getInitials(client.clientName);

  const monthBannerColor = isSettled
    ? palette.success
    : monthStatus.paid
      ? palette.success
      : palette.danger;

  const monthName = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={[styles.avatar, { backgroundColor: `${accent}1E` }]}>
                <AppText style={[styles.avatarText, { color: accent }]}>{initials}</AppText>
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="h2" style={{ color: palette.text }} numberOfLines={1}>
                  {client.clientName}
                </AppText>
                <View style={styles.badges}>
                  <View style={[styles.badge, { backgroundColor: `${palette.accentTeal}18` }]}>
                    <AppText variant="caption" style={{ color: palette.accentTeal, fontWeight: '700', fontSize: 10.5 }}>
                      {client.interestRate}% {rateSuffix}
                    </AppText>
                  </View>
                  <View style={[styles.badge, { backgroundColor: `${accent}1A` }]}>
                    <AppText variant="caption" style={{ color: accent, fontWeight: '700', fontSize: 10.5 }}>
                      {client.status}
                    </AppText>
                  </View>
                </View>
              </View>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* This Month Interest Paid / Due Status Banner */}
            <View
              style={[
                styles.monthBanner,
                {
                  backgroundColor: `${monthBannerColor}14`,
                  borderColor: `${monthBannerColor}44`,
                },
              ]}
            >
              <Ionicons
                name={
                  isSettled
                    ? 'checkmark-done-circle'
                    : monthStatus.paid
                      ? 'checkmark-circle'
                      : 'alert-circle'
                }
                size={24}
                color={monthBannerColor}
              />
              <View style={{ flex: 1 }}>
                <AppText style={{ color: monthBannerColor, fontSize: 13.5, fontWeight: '800' }}>
                  {isSettled
                    ? 'Loan Settled'
                    : monthStatus.paid
                      ? `Interest Paid for ${monthName}`
                      : `Interest Pending for ${monthName}`}
                </AppText>
                <AppText variant="caption" style={{ color: palette.textMuted, marginTop: 2 }}>
                  {isSettled
                    ? 'All principal has been recovered.'
                    : monthStatus.paid
                      ? `Received ${formatCurrencyExact(monthStatus.amount)}${
                          monthStatus.paidDate ? ` on ${formatDate(monthStatus.paidDate)}` : ''
                        }`
                      : `Expected ~${formatCurrencyExact(client.monthlyInterestAmount || 0)} this month`}
                </AppText>
              </View>
            </View>

            {/* Summary Numbers Grid */}
            <View style={styles.grid}>
              <View style={[styles.gridCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>GIVEN</AppText>
                <AppText style={[styles.gridVal, { color: palette.text }]} numberOfLines={1}>
                  {formatCurrencyExact(client.totalPrincipalGiven)}
                </AppText>
              </View>
              <View style={[styles.gridCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>RETURNED</AppText>
                <AppText style={[styles.gridVal, { color: palette.accentTeal }]} numberOfLines={1}>
                  {formatCurrencyExact(client.totalPrincipalReturned)}
                </AppText>
              </View>
              <View style={[styles.gridCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>PENDING PRIN.</AppText>
                <AppText style={[styles.gridVal, { color: palette.accentOrange }]} numberOfLines={1}>
                  {formatCurrencyExact(client.pendingPrincipal)}
                </AppText>
              </View>
              <View style={[styles.gridCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>MONTHLY INT.</AppText>
                <AppText style={[styles.gridVal, { color: palette.primary }]} numberOfLines={1}>
                  {formatCurrencyExact(client.monthlyInterestAmount)}
                </AppText>
              </View>
              <View style={[styles.gridCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>INT. EARNED</AppText>
                <AppText style={[styles.gridVal, { color: palette.success }]} numberOfLines={1}>
                  {formatCurrencyExact(client.totalInterestEarned)}
                </AppText>
              </View>
              <View style={[styles.gridCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>PENDING INT.</AppText>
                <AppText style={[styles.gridVal, { color: palette.danger }]} numberOfLines={1}>
                  {formatCurrencyExact(client.pendingInterest)}
                </AppText>
              </View>
            </View>

            {/* Total Recovery Strip */}
            <View style={[styles.totalBox, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
              <AppText variant="caption" style={{ color: palette.textMuted, fontWeight: '700' }}>
                TOTAL PENDING RECOVERY
              </AppText>
              <AppText style={{ color: palette.primary, fontSize: 18, fontWeight: '800' }}>
                {formatCurrencyExact(client.totalPending)}
              </AppText>
            </View>

            {/* Full Details List */}
            <View style={[styles.detailsCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <DetailRow icon="call-outline" label="Mobile" value={client.mobile || '—'} palette={palette} />
              <DetailRow icon="location-outline" label="Address" value={client.address || '—'} palette={palette} />
              <DetailRow
                icon="calendar-outline"
                label="Start Date"
                value={client.startDate ? formatDate(client.startDate) : '—'}
                palette={palette}
              />
              <DetailRow
                icon="alarm-outline"
                label="Due Date"
                value={client.dueDate ? formatDate(client.dueDate) : '—'}
                palette={palette}
              />
              <DetailRow
                icon="checkmark-done-outline"
                label="Last Interest Paid"
                value={monthStatus.lastPaidDate ? formatDate(monthStatus.lastPaidDate) : 'Never'}
                valueColor={monthStatus.lastPaidDate ? palette.success : palette.danger}
                palette={palette}
              />
              <DetailRow
                icon="receipt-outline"
                label="Ledger Entries"
                value={`${client.ledger?.length || 0} transactions`}
                palette={palette}
              />
              {client.notes ? (
                <DetailRow icon="document-text-outline" label="Notes" value={client.notes} palette={palette} />
              ) : null}
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              <Button
                title="Ledger"
                variant="secondary"
                icon="list-outline"
                onPress={() => {
                  onClose();
                  onOpenLedger?.(client);
                }}
                style={{ flex: 1 }}
              />
              <Button
                title="Collect Int."
                icon="cash-outline"
                onPress={() => {
                  onClose();
                  onCollectInterest?.(client);
                }}
                style={{ flex: 1 }}
              />
              <Button
                title="Edit"
                variant="secondary"
                onPress={() => {
                  onClose();
                  onEdit?.(client);
                }}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    padding: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '800',
  },
  badges: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  badge: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  monthBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  gridCard: {
    width: '48.6%',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  gridVal: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 12,
  },
  detailsCard: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 12,
  },
  detailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  detailValue: {
    fontSize: 12.5,
    fontWeight: '600',
    textAlign: 'right',
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
});
