import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../../components/layout/ScreenContainer';
import { Header, AppText, Input, Button, AlertDialog } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { addFamilyMember, removeFamilyMember } from '../../services/authService';
import { colors, radius } from '../../theme';

export default function ProfileScreen({ navigation }) {
  const { user, setUser, logout } = useAuth();
  const [memberName, setMemberName] = useState('');
  const [memberMobile, setMemberMobile] = useState('');
  const [saving, setSaving] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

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
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={28} color={colors.primary} />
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

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <AppText variant="h2">Family Members</AppText>
            <View style={styles.countBadge}>
              <AppText variant="caption" style={styles.countText}>{members.length} members</AppText>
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
                <View key={m._id || m.mobile} style={styles.memberRow}>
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

        <View style={styles.sectionCard}>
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

          <Pressable
            onPress={() =>
              setAlertState({
                visible: true,
                type: 'info',
                icon: 'settings-outline',
                title: 'Settings',
                message: `Currency: ${user?.currency || 'INR'}\nTheme: Dark Mode`,
                confirmText: 'OK',
                onConfirm: () => setAlertState({ visible: false }),
              })
            }
            style={styles.menuRow}
          >
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(22, 197, 216, 0.16)' }]}>
              <Ionicons name="settings-outline" size={18} color={colors.accentTeal} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={styles.menuTitle}>Settings</AppText>
              <AppText variant="caption">Currency ({user?.currency || 'INR'}), preferences</AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>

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

        <Button title="Logout" variant="danger" icon="log-out-outline" onPress={handleLogout} />
      </ScrollView>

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
