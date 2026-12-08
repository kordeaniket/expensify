import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import WelcomeScreen from '../screens/Welcome/WelcomeScreen';
import WalletScreen from '../screens/Wallet/WalletScreen';
import InsightScreen from '../screens/Insight/InsightScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import { colors } from '../theme';
import MoreScreen from '../screens/More/MoreScreen';

const Tab = createBottomTabNavigator();
const icons = { Home: 'home-outline', Wallet: 'wallet-outline', Insight: 'bar-chart-outline', Profile: 'person-outline' };

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        lazy: true,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.text,
        tabBarStyle: { backgroundColor: colors.surface, borderTopWidth: 0, height: 64 },
        tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size + 2} color={color} />,
      })}
    >
      <Tab.Screen name="Home" component={WelcomeScreen} />
      <Tab.Screen name="Wallet" component={WalletScreen} />
      <Tab.Screen name="Insight" component={InsightScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
}
