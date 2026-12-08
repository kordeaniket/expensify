import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import WelcomeScreen from '../screens/Welcome/WelcomeScreen';
import IncomeTrackerScreen from '../screens/IncomeTracker/IncomeTrackerScreen';
import ExpenseTrackerScreen from '../screens/ExpenseTracker/ExpenseTrackerScreen';
import DailyPlansScreen from '../screens/DailyPlans/DailyPlansScreen';
import MoreScreen from '../screens/More/MoreScreen';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();
const ICONS = {
  Dashboard: { active: 'grid', inactive: 'grid-outline' },
  Income: { active: 'arrow-down-circle', inactive: 'arrow-down-circle-outline' },
  Expenses: { active: 'trending-up', inactive: 'trending-up-outline' },
  Plans: { active: 'checkbox', inactive: 'checkbox-outline' },
  More: { active: 'apps', inactive: 'apps-outline' },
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
        tabBarLabelStyle: styles.label,
        tabBarStyle: styles.bar,
        tabBarIcon: ({ focused, color }) => {
          const iconSet = ICONS[route.name] || ICONS.Dashboard;
          return (
            <View style={[styles.iconPill, focused && styles.iconPillActive]}>
              <Ionicons
                name={focused ? iconSet.active : iconSet.inactive}
                size={20}
                color={color}
              />
            </View>
          );
        },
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

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    height: 70,
    paddingTop: 8,
    paddingBottom: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  iconPill: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 16,
  },
  iconPillActive: {
    backgroundColor: 'rgba(242, 185, 59, 0.16)',
  },
});
