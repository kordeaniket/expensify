import React, { useState } from 'react';
import { View, Alert } from 'react-native';
import ScreenContainer from '../../components/layout/ScreenContainer';
import AppText from '../../components/common/AppText';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    setLoading(true);
    try { await (isLogin ? login(form) : register(form)); }
    catch (e) { Alert.alert('Error', e.response?.data?.message || e.message); }
    finally { setLoading(false); }
  };

  return (
    <ScreenContainer style={{ padding: 24, justifyContent: 'center' }}>
      <AppText variant="h1" style={{ marginBottom: 24 }}>{isLogin ? 'Welcome back' : 'Create account'}</AppText>
      {!isLogin && <Input placeholder="Name" value={form.name} onChangeText={set('name')} />}
      <Input placeholder="Email" autoCapitalize="none" value={form.email} onChangeText={set('email')} />
      <Input placeholder="Password" secureTextEntry value={form.password} onChangeText={set('password')} />
      <Button title={isLogin ? 'Login' : 'Register'} onPress={submit} loading={loading} />
      <View style={{ marginTop: 16 }}>
        <AppText variant="caption" style={{ textAlign: 'center' }} onPress={() => setIsLogin(!isLogin)}>
          {isLogin ? "Don't have an account? Register" : 'Have an account? Login'}
        </AppText>
      </View>
    </ScreenContainer>
  );
}
