import React, { useState } from 'react';
import { Modal, View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, AlertDialog } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrencyExact, formatDate } from '../../utils/format';
import { colors, radius } from '../../theme';

const ENTRY_META = {
  interest_received: { label: 'Interest Received', color: colors.success, prefix: '+' },
  principal_received: { label: 'Principal Returned', color: colors.accentTeal, prefix: '-' },
  principal_given: { label: 'Money Given', color: colors.accentOrange, prefix: '+' },
};

export default function LoanLedgerModal({
  visible,
  client,
  onClose,
  onDeleteEntry,
  apiError,
}) {
  const { colors: palette } = useThemeMode();
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  if (!client) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <AppText variant="h2" numberOfLines={1}>{client.clientName} — Ledger</AppText>
              <AppText variant="caption">
                Pending Principal: {formatCurrencyExact(client.pendingPrincipal)} • Pending Interest: {formatCurrencyExact(client.pendingInterest)}
              </AppText>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          {apiError ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle-outline" size={18} color={colors.danger} />
              <AppText variant="caption" style={styles.errorBannerText}>{apiError}</AppText>
            </View>
          ) : null}

          <View style={[styles.summaryStrip, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <View style={styles.summaryCol}>
              <AppText variant="caption">Given</AppText>
              <AppText style={styles.summaryVal}>{formatCurrencyExact(client.totalPrincipalGiven)}</AppText>
            </View>
            <View style={styles.summaryCol}>
              <AppText variant="caption">Returned</AppText>
              <AppText style={[styles.summaryVal, { color: colors.accentTeal }]}>
                {formatCurrencyExact(client.totalPrincipalReturned)}
              </AppText>
            </View>
            <View style={styles.summaryCol}>
              <AppText variant="caption">Interest</AppText>
              <AppText style={[styles.summaryVal, { color: colors.success }]}>
                {formatCurrencyExact(client.totalInterestEarned)}
              </AppText>
            </View>
          </View>

          <AppText variant="h2" style={{ fontSize: 15, marginBottom: 10 }}>
            Ledger History ({client.ledger?.length || 0})
          </AppText>

          <ScrollView showsVerticalScrollIndicator={false}>
            {(client.ledger || []).length === 0 ? (
              <AppText variant="caption" style={{ textAlign: 'center', paddingVertical: 24 }}>
                No ledger entries yet.
              </AppText>
            ) : (
              client.ledger.map((entry) => {
                const meta = ENTRY_META[entry.entryType] || ENTRY_META.interest_received;
                return (
                  <View key={entry._id} style={[styles.ledgerRow, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                    <View style={{ flex: 1, marginRight: 8 }}>
                      <AppText style={[styles.ledgerType, { color: meta.color }]}>
                        {meta.label}
                      </AppText>
                      <AppText variant="caption">
                        {formatDate(entry.date)} • {entry.paymentMode || 'Cash'}
                      </AppText>
                      {entry.note ? (
                        <AppText variant="caption" numberOfLines={2}>{entry.note}</AppText>
                      ) : null}
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 4 }}>
                      <AppText style={[styles.ledgerAmt, { color: meta.color }]}>
                        {meta.prefix}{formatCurrencyExact(entry.amount)}
                      </AppText>
                      <Pressable onPress={() => setDeleteTargetId(entry._id)} hitSlop={8}>
                        <Ionicons name="trash-outline" size={16} color={colors.danger} />
                      </Pressable>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>

      <AlertDialog
        visible={Boolean(deleteTargetId)}
        type="danger"
        title="Delete Ledger Entry"
        message="Remove this entry from the client ledger?"
        cancelText="Cancel"
        confirmText="Delete"
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={async () => {
          const entryId = deleteTargetId;
          setDeleteTargetId(null);
          await onDeleteEntry(client._id, entryId);
        }}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: colors.border,
    padding: 20,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 92, 92, 0.14)',
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.md,
    padding: 10,
    marginBottom: 12,
  },
  errorBannerText: {
    color: colors.danger,
    flex: 1,
  },
  summaryStrip: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 14,
  },
  summaryCol: {
    flex: 1,
    alignItems: 'center',
  },
  summaryVal: {
    fontSize: 13.5,
    fontWeight: '700',
    marginTop: 2,
  },
  ledgerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 8,
  },
  ledgerType: {
    fontSize: 13.5,
    fontWeight: '700',
    marginBottom: 2,
  },
  ledgerAmt: {
    fontSize: 14.5,
    fontWeight: '700',
  },
});
