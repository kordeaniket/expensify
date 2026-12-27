import React, { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, Switch, KeyboardAvoidingView, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../../components/layout/ScreenContainer';
import { Header, AppText, Input, Button, AlertDialog } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { useThemeMode } from '../../context/ThemeContext';
import useScrollToTop from '../../hooks/useScrollToTop';
import { addFamilyMember, removeFamilyMember } from '../../services/authService';
import { exportBackup, restoreBackup, resetAppData } from '../../services/backupService';
import { colors, radius } from '../../theme';

export default function ProfileScreen({ navigation }) {
  const scrollRef = useScrollToTop();
  const { user, setUser, logout } = useAuth();
  const { isDark, colors: palette, toggleTheme } = useThemeMode();
  const [memberName, setMemberName] = useState('');
  const [memberMobile, setMemberMobile] = useState('');
  const [saving, setSaving] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [lastBackupAt, setLastBackupAt] = useState(null);
  const [alertState, setAlertState] = useState({ visible: false });

  useEffect(() => {
    AsyncStorage.getItem('lastBackupAt')
      .then((val) => val && setLastBackupAt(val))
      .catch(() => {});
  }, []);

  const handleBackupToDrive = async () => {
    setBackingUp(true);
    try {
      const backup = await exportBackup();
      const dateStr = new Date().toISOString().slice(0, 10);
      const fileUri = `${FileSystem.cacheDirectory}expensify-backup-${dateStr}.json`;
      await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(backup, null, 2), {
        encoding: FileSystem.EncodingType.UTF8,
      });

      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        throw new Error('Sharing is not available on this device.');
      }

      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/json',
        dialogTitle: 'Save Backup to Google Drive',
        UTI: 'public.json',
      });

      const nowIso = new Date().toLocaleString();
      await AsyncStorage.setItem('lastBackupAt', nowIso);
      setLastBackupAt(nowIso);

      setAlertState({
        visible: true,
        type: 'success',
        icon: 'cloud-done-outline',
        title: 'Backup Ready',
        message: `Exported ${backup.totalRecords} records. Select "Save to Drive" in the share sheet to store it on Google Drive.`,
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Backup Failed',
        message: e.response?.data?.message || e.message || 'Could not create backup.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setBackingUp(false);
    }
  };

  const handleRestoreFromDrive = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/json', '*/*'],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.length) return;

      const fileUri = result.assets[0].uri;
      const content = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      const parsed = JSON.parse(content);
      if (!parsed?.data) {
        throw new Error('Selected file is not a valid Expensify backup.');
      }

      setAlertState({
        visible: true,
        type: 'warning',
        icon: 'cloud-download-outline',
        title: 'Restore Backup',
        message: `Restore ${parsed.totalRecords || 0} records from this backup? Existing records will be replaced.`,
        cancelText: 'Cancel',
        confirmText: 'Restore',
        onCancel: () => setAlertState({ visible: false }),
        onConfirm: async () => {
          setAlertState({ visible: false });
          setRestoring(true);
          try {
            const res = await restoreBackup({ data: parsed.data });
            setAlertState({
              visible: true,
              type: 'success',
              icon: 'checkmark-circle-outline',
              title: 'Restore Complete',
              message: `Successfully restored ${res.restoredCount} records from your backup.`,
              confirmText: 'OK',
              onConfirm: () => setAlertState({ visible: false }),
            });
          } catch (err) {
            setAlertState({
              visible: true,
              type: 'danger',
              title: 'Restore Failed',
              message: err.response?.data?.message || err.message || 'Could not restore backup.',
              confirmText: 'OK',
              onConfirm: () => setAlertState({ visible: false }),
            });
          } finally {
            setRestoring(false);
          }
        },
      });
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Invalid Backup File',
        message: e.message || 'Could not read the selected backup file.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    }
  };

  const handleAddMember = async () => {
    if (!memberName.trim() || !memberMobile.trim()) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Member Details',
        message: 'Enter both family member name and mobile number.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }
    setSaving(true);
    try {
      const updated = await addFamilyMember({
        name: memberName.trim(),
        mobile: memberMobile.trim(),
      });
      setUser(updated);
      setMemberName('');
      setMemberMobile('');
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Error',
        message: e.response?.data?.message || 'Could not add family member.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveMember = (member) => {
    setAlertState({
      visible: true,
      type: 'danger',
      title: 'Remove Member',
      message: `Remove "${member.name}" (${member.mobile}) from shared login?`,
      cancelText: 'Cancel',
      confirmText: 'Remove',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        const updated = await removeFamilyMember(member._id);
        setUser(updated);
      },
    });
  };

  const handleResetData = () => {
    setAlertState({
      visible: true,
      type: 'danger',
      icon: 'trash-outline',
      title: 'Reset All Data',
      message:
        'This will permanently delete all transactions, income, expenses, assets, goals, daily plans, places, books, and lending records.\n\nYour Masters (Categories, Payment Modes, Asset Classes & Master Data) will NOT be deleted.',
      cancelText: 'Cancel',
      confirmText: 'Delete & Reset',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        setResetting(true);
        try {
          const res = await resetAppData();
          setAlertState({
            visible: true,
            type: 'success',
            icon: 'checkmark-circle-outline',
            title: 'Data Reset Complete',
            message: `Deleted ${res.deletedCount || 0} records. All master data is safely preserved.`,
            confirmText: 'OK',
            onConfirm: () => setAlertState({ visible: false }),
          });
        } catch (err) {
          setAlertState({
            visible: true,
            type: 'danger',
            title: 'Reset Failed',
            message: err.response?.data?.message || err.message || 'Could not reset data.',
            confirmText: 'OK',
            onConfirm: () => setAlertState({ visible: false }),
          });
        } finally {
          setResetting(false);
        }
      },
    });
  };

  const handleLogout = () => {
    setAlertState({
      visible: true,
      type: 'danger',
      icon: 'log-out-outline',
      title: 'Confirm Logout',
      message: 'Are you sure you want to log out of your account?',
      cancelText: 'Stay',
      confirmText: 'Logout',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        await logout();
      },
    });
  };

  const members = user?.familyMembers || [];

  return (
    <ScreenContainer>
      <Header title="Profile" onLeft={navigation.canGoBack() ? () => navigation.goBack() : undefined} />
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={[styles.profileCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={28} color={palette.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="h2">{user?.name || 'User'}</AppText>
            <AppText variant="caption">{user?.email}</AppText>
            {user?.mobile ? <AppText variant="caption">Mobile: {user.mobile}</AppText> : null}
            {user?.loggedInAs ? (
              <View style={styles.memberBadge}>
                <AppText variant="caption" style={styles.memberBadgeText}>
                  Signed in as {user.loggedInAs.name} ({user.loggedInAs.mobile})
                </AppText>
              </View>
            ) : null}
          </View>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2">Family Members</AppText>
            <View style={[styles.countBadge, { backgroundColor: palette.surfaceAlt }]}>
              <AppText variant="caption" style={[styles.countText, { color: palette.primary }]}>{members.length} members</AppText>
            </View>
          </View>
          <AppText variant="caption" style={styles.subText}>
            Family members can log in to this account using their mobile number.
          </AppText>

          <Input
            placeholder="Member name"
            value={memberName}
            onChangeText={setMemberName}
            containerStyle={{ marginBottom: 8 }}
          />
          <View style={styles.addRow}>
            <Input
              placeholder="Member mobile number"
              keyboardType="phone-pad"
              value={memberMobile}
              onChangeText={setMemberMobile}
              containerStyle={{ flex: 1, marginBottom: 0 }}
            />
            <Button title="Add" size="sm" onPress={handleAddMember} loading={saving} />
          </View>

          {members.length === 0 ? (
            <AppText variant="caption" style={styles.emptyText}>No family members added yet.</AppText>
          ) : (
            <View style={styles.memberList}>
              {members.map((m) => (
                <View key={m._id || m.mobile} style={[styles.memberRow, { backgroundColor: palette.surfaceAlt }]}>
                  <View>
                    <AppText style={styles.memberName}>{m.name}</AppText>
                    <AppText variant="caption">{m.mobile}</AppText>
                  </View>
                  <Pressable onPress={() => handleRemoveMember(m)} hitSlop={6}>
                    <Ionicons name="trash-outline" size={18} color={colors.danger} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={[styles.sectionCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2">Google Drive Backup</AppText>
            <Ionicons name="logo-google" size={18} color={palette.accentTeal} />
          </View>
          <AppText variant="caption" style={styles.subText}>
            Export all transactions, assets, goals, plans, and masters to Google Drive or restore from a saved backup file.
          </AppText>
          {lastBackupAt ? (
            <AppText variant="caption" style={{ color: colors.success, marginBottom: 12, fontWeight: '600' }}>
              Last backup: {lastBackupAt}
            </AppText>
          ) : null}
          <View style={{ gap: 10 }}>
            <Button
              title="Backup to Google Drive"
              icon="cloud-upload-outline"
              onPress={handleBackupToDrive}
              loading={backingUp}
            />
            <Button
              title="Restore from Drive / File"
              variant="secondary"
              icon="cloud-download-outline"
              onPress={handleRestoreFromDrive}
              loading={restoring}
            />
          </View>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <AppText variant="h2" style={{ marginBottom: 12 }}>Account & Preferences</AppText>

          <Pressable
            onPress={() =>
              setAlertState({
                visible: true,
                type: 'info',
                icon: 'construct-outline',
                title: 'Tools',
                message: 'Quick financial calculators and export tools are coming soon.',
                confirmText: 'OK',
                onConfirm: () => setAlertState({ visible: false }),
              })
            }
            style={styles.menuRow}
          >
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(139, 92, 246, 0.16)' }]}>
              <Ionicons name="construct-outline" size={18} color={colors.accentPurple} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={styles.menuTitle}>Tools</AppText>
              <AppText variant="caption">Utilities & calculators</AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>

          <View style={styles.menuRow}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(22, 197, 216, 0.16)' }]}>
              <Ionicons name={isDark ? 'moon-outline' : 'sunny-outline'} size={18} color={colors.accentTeal} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={styles.menuTitle}>Appearance</AppText>
              <AppText variant="caption">{isDark ? 'Dark Mode' : 'Light Mode'} • Currency ({user?.currency || 'INR'})</AppText>
            </View>
            <Switch
              value={!isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <Pressable
            onPress={() => navigation.navigate('Onboarding')}
            style={[styles.menuRow, { borderBottomWidth: 0, paddingBottom: 4 }]}
          >
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(242, 185, 59, 0.16)' }]}>
              <Ionicons name="sparkles-outline" size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={styles.menuTitle}>App Feature Tour</AppText>
              <AppText variant="caption">View 5-screen animated walkthrough</AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: palette.surface, borderColor: 'rgba(239, 68, 68, 0.35)' }]}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2" style={{ color: colors.danger }}>Danger Zone</AppText>
            <Ionicons name="warning-outline" size={18} color={colors.danger} />
          </View>
          <AppText variant="caption" style={styles.subText}>
            Delete all transactions, assets, goals, plans, places, books, and lending entries. Your Master Data (Categories, Payment Modes, Asset Classes & Master Options) will be kept intact.
          </AppText>
          <Button
            title="Reset All Data"
            variant="danger"
            icon="trash-outline"
            onPress={handleResetData}
            loading={resetting}
          />
        </View>

        <Button title="Logout" variant="danger" icon="log-out-outline" onPress={handleLogout} />
      </ScrollView>
      </KeyboardAvoidingView>

      <AlertDialog {...alertState} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 16,
    marginBottom: 16,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(242, 185, 59, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  memberBadge: {
    marginTop: 6,
    backgroundColor: 'rgba(22, 197, 216, 0.15)',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  memberBadgeText: {
    color: colors.accentTeal,
    fontWeight: '600',
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 16,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  countBadge: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  countText: {
    color: colors.primary,
    fontWeight: '700',
  },
  subText: {
    marginBottom: 12,
    lineHeight: 17,
  },
  addRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 14,
    textAlign: 'center',
  },
  memberList: {
    marginTop: 14,
    gap: 8,
  },
  memberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '600',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
});
