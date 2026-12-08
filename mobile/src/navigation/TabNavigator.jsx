import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import WelcomeScreen from '../screens/Welcome/WelcomeScreen';
import WalletScreen from '../screens/Wallet/WalletScreen';
import ExpenseTrackerScreen from '../screens/ExpenseTracker/ExpenseTrackerScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import { colors } from '../theme';
import MoreScreen from '../screens/More/MoreScreen';

const Tab = createBottomTabNavigator();
const icons = {
  Dashboard: 'grid-outline',
  Expenses: 'trending-up-outline',
  Wallet: 'wallet-outline',
  Profile: 'person-outline',
  More: 'apps-outline',
};

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        lazy: true,
        tabBarShowLabel: true,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginBottom: 4 },
        tabBarStyle: { backgroundColor: colors.surface, borderTopWidth: 0, height: 66, paddingTop: 6 },
        tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size} color={color} />,
      })}
    >
      <Tab.Screen name="Dashboard" component={WelcomeScreen} />
      <Tab.Screen name="Expenses" component={ExpenseTrackerScreen} />
      <Tab.Screen name="Wallet" component={WalletScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
}
