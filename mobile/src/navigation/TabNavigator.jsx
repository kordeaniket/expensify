import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import WelcomeScreen from '../screens/Welcome/WelcomeScreen';
import IncomeTrackerScreen from '../screens/IncomeTracker/IncomeTrackerScreen';
import ExpenseTrackerScreen from '../screens/ExpenseTracker/ExpenseTrackerScreen';
import DailyPlansScreen from '../screens/DailyPlans/DailyPlansScreen';
import { colors } from '../theme';
import MoreScreen from '../screens/More/MoreScreen';

const Tab = createBottomTabNavigator();
const icons = {
  Dashboard: 'grid-outline',
  Income: 'arrow-down-circle-outline',
  Expenses: 'trending-up-outline',
  Plans: 'checkbox-outline',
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
      <Tab.Screen name="Income" component={IncomeTrackerScreen} />
      <Tab.Screen name="Expenses" component={ExpenseTrackerScreen} />
      <Tab.Screen name="Plans" component={DailyPlansScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
}
