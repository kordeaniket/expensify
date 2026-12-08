import React from 'react';
import { View } from 'react-native';
import ScreenContainer from '../../components/layout/ScreenContainer';
import Header from '../../components/common/Header';
import AppText from '../../components/common/AppText';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  return (
    <ScreenContainer>
      <Header title="Profile" onLeft={navigation.canGoBack() ? () => navigation.goBack() : undefined} />
      <View style={{ padding: 16 }}>
        <AppText variant="h2">{user?.name}</AppText>
        <AppText variant="caption" style={{ marginBottom: 24 }}>{user?.email}</AppText>
        <Button title="Logout" onPress={logout} />
      </View>
    </ScreenContainer>
  );
}
