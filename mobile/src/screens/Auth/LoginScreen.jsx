import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../../components/layout/ScreenContainer';
import { AppText, Input, Button, SegmentPills, AlertDialog } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { colors, radius } from '../../theme';

const AUTH_MODES = [
  { key: 'login', label: 'Login' },
  { key: 'register', label: 'Register' },
];

export default function LoginScreen() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [loginWith, setLoginWith] = useState('mobile'); // 'mobile' | 'email'
  const [showPass, setShowPass] = useState(false);

  const [identifier, setIdentifier] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');

  const [familyMembers, setFamilyMembers] = useState([]);
  const [memberName, setMemberName] = useState('');
  const [memberMobile, setMemberMobile] = useState('');

  const [loading, setLoading] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const isLogin = mode === 'login';

  const showError = (title, message) => {
    setAlertState({
      visible: true,
      type: 'warning',
      title,
      message,
      confirmText: 'OK',
      onConfirm: () => setAlertState({ visible: false }),
    });
  };

  const addMember = () => {
    const n = memberName.trim();
    const m = memberMobile.replace(/\s+/g, '').trim();
    if (!n || !m) {
      showError('Member Details', 'Enter both family member name and mobile number.');
      return;
    }
    if (familyMembers.some((item) => item.mobile === m)) {
      showError('Duplicate Mobile', 'This mobile number is already added.');
      return;
    }
    setFamilyMembers((prev) => [...prev, { name: n, mobile: m }]);
    setMemberName('');
    setMemberMobile('');
  };

  const removeMember = (idx) => {
    setFamilyMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  const submit = async () => {
    if (isLogin) {
      if (!identifier.trim() || !password) {
        showError('Missing Fields', 'Please enter your email or mobile number and password.');
        return;
      }
    } else {
      if (!name.trim() || !email.trim() || !mobile.trim() || !password) {
        showError('Missing Fields', 'Please fill in name, email, mobile number, and password.');
        return;
      }
    }

    setLoading(true);
    try {
      if (isLogin) {
        await login({ identifier: identifier.trim(), password });
      } else {
        await register({
          name: name.trim(),
          email: email.trim(),
          mobile: mobile.trim(),
          password,
          familyMembers,
        });
      }
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: isLogin ? 'Login Failed' : 'Registration Failed',
        message: e.response?.data?.message || e.message,
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandBox}>
            <View style={styles.logoBadge}>
              <Ionicons name="wallet-outline" size={28} color={colors.primary} />
            </View>
            <AppText variant="h1">{isLogin ? 'Welcome Back' : 'Create Account'}</AppText>
            <AppText variant="caption" style={styles.subtitle}>
              {isLogin
                ? 'Sign in with email or your family mobile number'
                : 'Register your account and add family members for shared access'}
            </AppText>
          </View>

          <View style={{ marginBottom: 20 }}>
            <SegmentPills options={AUTH_MODES} active={mode} onChange={setMode} />
          </View>

          {isLogin ? (
            <>
              <Input
                label={loginWith === 'mobile' ? 'Mobile Number' : 'Email Address'}
                leftIcon={loginWith === 'mobile' ? 'call-outline' : 'mail-outline'}
                placeholder={loginWith === 'mobile' ? 'Enter registered mobile number' : 'Enter your email'}
                keyboardType={loginWith === 'mobile' ? 'phone-pad' : 'email-address'}
                autoCapitalize="none"
                value={identifier}
                onChangeText={setIdentifier}
              />
              <Input
                label="Password"
                leftIcon="lock-closed-outline"
                rightIcon={showPass ? 'eye-off-outline' : 'eye-outline'}
                onRightPress={() => setShowPass(!showPass)}
                placeholder="Enter password"
                secureTextEntry={!showPass}
                value={password}
                onChangeText={setPassword}
              />
              <Pressable
                onPress={() => {
                  setLoginWith(loginWith === 'mobile' ? 'email' : 'mobile');
                  setIdentifier('');
                }}
                style={styles.switchLoginMode}
              >
                <AppText variant="caption" style={styles.switchLoginText}>
                  {loginWith === 'mobile' ? 'Sign in with Email instead' : 'Sign in with Mobile Number instead'}
                </AppText>
              </Pressable>
              <AppText variant="caption" style={styles.hintText}>
                Tip: Both account owners and added family members can sign in using their mobile number.
              </AppText>
            </>
          ) : (
            <>
              <Input
                label="Full Name"
                leftIcon="person-outline"
                placeholder="Enter your full name"
                value={name}
                onChangeText={setName}
              />
              <Input
                label="Email Address"
                leftIcon="mail-outline"
                placeholder="Enter your email"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
              <Input
                label="Mobile Number"
                leftIcon="call-outline"
                placeholder="Enter mobile number"
                keyboardType="phone-pad"
                value={mobile}
                onChangeText={setMobile}
              />
              <Input
                label="Password"
                leftIcon="lock-closed-outline"
                rightIcon={showPass ? 'eye-off-outline' : 'eye-outline'}
                onRightPress={() => setShowPass(!showPass)}
                placeholder="Create a password"
                secureTextEntry={!showPass}
                value={password}
                onChangeText={setPassword}
              />

              <View style={styles.familyCard}>
                <View style={styles.familyHeader}>
                  <View style={styles.familyTitleRow}>
                    <Ionicons name="people-outline" size={18} color={colors.accentTeal} />
                    <AppText style={styles.familyTitle}>Family Members (Optional)</AppText>
                  </View>
                  <View style={styles.countBadge}>
                    <AppText variant="caption" style={styles.countText}>
                      {familyMembers.length} added
                    </AppText>
                  </View>
                </View>
                <AppText variant="caption" style={styles.familySub}>
                  Added members can log in to this shared account using their mobile number.
                </AppText>

                <Input
                  placeholder="Member name (e.g. Priya)"
                  value={memberName}
                  onChangeText={setMemberName}
                  containerStyle={{ marginBottom: 8 }}
                />
                <View style={styles.memberRow}>
                  <Input
                    placeholder="Member mobile number"
                    keyboardType="phone-pad"
                    value={memberMobile}
                    onChangeText={setMemberMobile}
                    containerStyle={{ flex: 1, marginBottom: 0 }}
                  />
                  <Button title="Add" variant="secondary" size="sm" onPress={addMember} />
                </View>

                {familyMembers.length > 0 ? (
                  <View style={styles.memberList}>
                    {familyMembers.map((m, idx) => (
                      <View key={`${m.mobile}-${idx}`} style={styles.memberChip}>
                        <View>
                          <AppText style={styles.memberName}>{m.name}</AppText>
                          <AppText variant="caption">{m.mobile}</AppText>
                        </View>
                        <Pressable onPress={() => removeMember(idx)} hitSlop={6}>
                          <Ionicons name="close-circle" size={20} color={colors.danger} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            </>
          )}

          <Button
            title={isLogin ? 'Login' : 'Create Account'}
            onPress={submit}
            loading={loading}
            style={{ marginTop: 6 }}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <AlertDialog {...alertState} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 40,
  },
  brandBox: {
    alignItems: 'center',
    marginBottom: 22,
  },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(242, 185, 59, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  subtitle: {
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  hintText: {
    marginBottom: 14,
    lineHeight: 18,
  },
  switchLoginMode: {
    alignSelf: 'flex-end',
    marginBottom: 10,
  },
  switchLoginText: {
    color: colors.primary,
    fontWeight: '600',
  },
  familyCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 16,
  },
  familyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  familyTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  familyTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  countBadge: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  countText: {
    color: colors.accentTeal,
    fontWeight: '700',
  },
  familySub: {
    marginBottom: 12,
    lineHeight: 17,
  },
  memberRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  memberList: {
    marginTop: 12,
    gap: 8,
  },
  memberChip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  memberName: {
    fontSize: 13,
    fontWeight: '600',
  },
});
