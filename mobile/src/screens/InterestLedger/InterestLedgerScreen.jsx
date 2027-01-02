import React, { useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../../components/layout/ScreenContainer';
import {
  Header,
  AppText,
  Input,
  SegmentPills,
  AlertDialog,
  Loader,
  FadeSlideIn,
} from '../../components/common';
import LoanClientCard from '../../components/loans/LoanClientCard';
import LoanClientFormModal from '../../components/loans/LoanClientFormModal';
import LoanActionModal from '../../components/loans/LoanActionModal';
import LoanLedgerModal from '../../components/loans/LoanLedgerModal';
import LoanClientDetailsModal from '../../components/loans/LoanClientDetailsModal';
import useFetch from '../../hooks/useFetch';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
import {
  getLoanClients,
  getLoanSummary,
  createLoanClient,
  updateLoanClient,
  addLoanLedgerEntry,
  removeLoanLedgerEntry,
  deleteLoanClient,
} from '../../services/loanService';
import { formatCurrencyExact } from '../../utils/format';
import { colors, radius } from '../../theme';

const STATUS_TABS = [
  { key: 'All', label: 'All' },
  { key: 'Active', label: 'Active' },
  { key: 'Settled', label: 'Settled' },
];

export default function InterestLedgerScreen({ navigation }) {
  const listRef = useScrollToTop();
  const { isDark, colors: palette } = useThemeMode();
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const clients = useFetch(
    () => getLoanClients({ status: statusFilter, search }),
    [statusFilter, search],
    { staleTime: 0 }
  );
  const summary = useFetch(getLoanSummary, [], { staleTime: 0 });

  const [formVisible, setFormVisible] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [actionState, setActionState] = useState({ visible: false, client: null, entryType: 'interest_received' });
  const [ledgerClient, setLedgerClient] = useState(null);
  const [viewingClient, setViewingClient] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [ledgerError, setLedgerError] = useState('');
  const [alertState, setAlertState] = useState({ visible: false });

  const refreshAll = () => Promise.all([clients.reload(), summary.reload()]);

  const openCreate = () => {
    setFormError('');
    setEditingClient(null);
    setFormVisible(true);
  };

  const openEdit = (client) => {
    setFormError('');
    setEditingClient(client);
    setFormVisible(true);
  };

  const openAction = (client, entryType) => {
    setActionError('');
    setActionState({ visible: true, client, entryType });
  };

  const openLedger = (client) => {
    setLedgerError('');
    setLedgerClient(client);
  };

  const handleSaveClient = async (payload) => {
    setFormError('');
    setSaving(true);
    try {
      if (editingClient) {
        await updateLoanClient(editingClient._id, payload);
      } else {
        await createLoanClient(payload);
      }
      setFormVisible(false);
      await refreshAll();
    } catch (e) {
      setFormError(e.response?.data?.message || e.message || 'Could not save client.');
    } finally {
      setSaving(false);
    }
  };

  const handleActionSubmit = async (payload) => {
    setActionError('');
    setSaving(true);
    try {
      await addLoanLedgerEntry(actionState.client._id, payload);
      setActionState({ visible: false, client: null, entryType: 'interest_received' });
      await refreshAll();
    } catch (e) {
      setActionError(e.response?.data?.message || e.message || 'Could not save entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLedgerEntry = async (clientId, entryId) => {
    setLedgerError('');
    try {
      const updated = await removeLoanLedgerEntry(clientId, entryId);
      setLedgerClient(updated);
      await refreshAll();
    } catch (e) {
      setLedgerError(e.response?.data?.message || e.message || 'Could not delete ledger entry.');
    }
  };

  const handleDeleteClient = (client) => {
    setAlertState({
      visible: true,
      type: 'danger',
      title: 'Delete Client',
      message: `Delete "${client.clientName}" and their entire ledger?`,
      cancelText: 'Cancel',
      confirmText: 'Delete',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        try {
          await deleteLoanClient(client._id);
          await refreshAll();
        } catch (e) {
          setAlertState({
            visible: true,
            type: 'danger',
            title: 'Delete Failed',
            message: e.response?.data?.message || e.message || 'Could not delete client.',
            confirmText: 'OK',
            onConfirm: () => setAlertState({ visible: false }),
          });
        }
      },
    });
  };

  const stats = summary.data || {
    totalClients: 0,
    activeClients: 0,
    settledClients: 0,
    totalMoneyGiven: 0,
    pendingPrincipal: 0,
    totalInterestEarned: 0,
    pendingInterest: 0,
    totalPending: 0,
  };

  const listHeader = (
    <View>
      <LinearGradient
        colors={isDark ? ['#2C2314', '#171C30'] : ['#FFFBEB', '#FFFFFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.heroCard,
          { borderColor: isDark ? 'rgba(242, 185, 59, 0.28)' : 'rgba(217, 155, 6, 0.22)' },
        ]}
      >
        <View style={styles.heroTop}>
          <View style={styles.heroTitleRow}>
            <View style={[styles.heroIconPill, { backgroundColor: `${palette.primary}1E` }]}>
              <Ionicons name="people-outline" size={16} color={palette.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" style={[styles.heroLabel, { color: palette.textMuted }]}>
                TOTAL PENDING RECOVERY
              </AppText>
              <AppText style={[styles.heroValue, { color: palette.text }]} numberOfLines={1}>
                {formatCurrencyExact(stats.totalPending)}
              </AppText>
            </View>
          </View>
          <View style={[styles.clientsBadge, { backgroundColor: `${palette.primary}1A` }]}>
            <AppText variant="caption" style={{ color: palette.primary, fontSize: 11, fontWeight: '800' }}>
              {stats.activeClients} Active
            </AppText>
          </View>
        </View>

        <View
          style={[
            styles.heroDivider,
            { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' },
          ]}
        />

        <View style={styles.heroGrid}>
          <View style={styles.heroCell}>
            <AppText variant="caption" style={[styles.cellLabel, { color: palette.textMuted }]}>GIVEN</AppText>
            <AppText style={[styles.cellVal, { color: palette.text }]} numberOfLines={1}>
              {formatCurrencyExact(stats.totalMoneyGiven)}
            </AppText>
          </View>
          <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
          <View style={styles.heroCell}>
            <AppText variant="caption" style={[styles.cellLabel, { color: palette.textMuted }]}>INT. EARNED</AppText>
            <AppText style={[styles.cellVal, { color: palette.success }]} numberOfLines={1}>
              {formatCurrencyExact(stats.totalInterestEarned)}
            </AppText>
          </View>
          <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
          <View style={styles.heroCell}>
            <AppText variant="caption" style={[styles.cellLabel, { color: palette.textMuted }]}>PEND. PRIN.</AppText>
            <AppText style={[styles.cellVal, { color: palette.accentOrange }]} numberOfLines={1}>
              {formatCurrencyExact(stats.pendingPrincipal)}
            </AppText>
          </View>
          <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
          <View style={styles.heroCell}>
            <AppText variant="caption" style={[styles.cellLabel, { color: palette.textMuted }]}>PEND. INT.</AppText>
            <AppText style={[styles.cellVal, { color: palette.danger }]} numberOfLines={1}>
              {formatCurrencyExact(stats.pendingInterest)}
            </AppText>
          </View>
        </View>
      </LinearGradient>

      <Input
        value={search}
        onChangeText={setSearch}
        placeholder="Search clients, mobile, notes..."
        leftIcon="search-outline"
        rightIcon={search ? 'close-circle' : undefined}
        onRightPress={() => setSearch('')}
      />

      <View style={{ marginBottom: 14 }}>
        <SegmentPills options={STATUS_TABS} active={statusFilter} onChange={setStatusFilter} />
      </View>
    </View>
  );

  return (
    <ScreenContainer>
      <Header
        title="Interest Ledger"
        onLeft={navigation.canGoBack() ? () => navigation.goBack() : undefined}
        rightIcon="add-circle-outline"
        onRight={openCreate}
      />

      <View style={{ paddingHorizontal: 16 }}>
        {listHeader}
      </View>

      <FlatList
        ref={listRef}
        data={clients.data || []}
        keyExtractor={(item) => item._id}
        refreshing={clients.loading}
        onRefresh={refreshAll}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          clients.loading ? (
            <Loader text="Loading client ledgers..." />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="people-outline" size={42} color={colors.textMuted} />
              <AppText style={styles.emptyTitle}>No lending clients yet</AppText>
              <AppText variant="caption">Tap + above to add a client and track interest</AppText>
            </View>
          )
        }
        renderItem={({ item, index }) => (
          <FadeSlideIn delay={Math.min(index, 8) * 40}>
            <LoanClientCard
              client={item}
              onView={setViewingClient}
              onCollectInterest={(c) => openAction(c, 'interest_received')}
              onCollectPrincipal={(c) => openAction(c, 'principal_received')}
              onGiveMore={(c) => openAction(c, 'principal_given')}
              onOpenLedger={openLedger}
              onEdit={openEdit}
              onDelete={handleDeleteClient}
            />
          </FadeSlideIn>
        )}
      />

      <LoanClientFormModal
        visible={formVisible}
        client={editingClient}
        onClose={() => setFormVisible(false)}
        onSubmit={handleSaveClient}
        saving={saving}
        apiError={formError}
      />

      <LoanActionModal
        visible={actionState.visible}
        client={actionState.client}
        entryType={actionState.entryType}
        onClose={() => setActionState({ visible: false, client: null, entryType: 'interest_received' })}
        onSubmit={handleActionSubmit}
        saving={saving}
        apiError={actionError}
      />

      <LoanLedgerModal
        visible={Boolean(ledgerClient)}
        client={ledgerClient}
        onClose={() => setLedgerClient(null)}
        onDeleteEntry={handleDeleteLedgerEntry}
        apiError={ledgerError}
      />

      <LoanClientDetailsModal
        visible={Boolean(viewingClient)}
        client={viewingClient}
        onClose={() => setViewingClient(null)}
        onCollectInterest={(c) => openAction(c, 'interest_received')}
        onOpenLedger={openLedger}
        onEdit={openEdit}
      />

      <AlertDialog {...alertState} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  heroCard: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 20,
    marginBottom: 14,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  heroTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  heroIconPill: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  heroValue: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 2,
  },
  clientsBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  heroDivider: {
    height: 1,
    marginVertical: 14,
  },
  heroGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
  },
  heroCell: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  heroSep: {
    width: 1,
    height: 32,
  },
  cellLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  cellVal: {
    fontSize: 12,
    fontWeight: '800',
    marginTop: 3,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
});
