import React, { useEffect, useRef } from 'react';
import { View, Pressable, Animated, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import WelcomeScreen from '../screens/Welcome/WelcomeScreen';
import IncomeTrackerScreen from '../screens/IncomeTracker/IncomeTrackerScreen';
import ExpenseTrackerScreen from '../screens/ExpenseTracker/ExpenseTrackerScreen';
import DailyPlansScreen from '../screens/DailyPlans/DailyPlansScreen';
import MoreScreen from '../screens/More/MoreScreen';
import { AppText } from '../components/common';
import { useThemeMode } from '../context/ThemeContext';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();
const ICONS = {
  Dashboard: { active: 'home', inactive: 'home-outline' },
  Income: { active: 'cash', inactive: 'cash-outline' },
  Expenses: { active: 'receipt', inactive: 'receipt-outline' },
  Plans: { active: 'today', inactive: 'today-outline' },
  More: { active: 'grid', inactive: 'grid-outline' },
};

function TabItem({ route, focused, onPress, palette }) {
  const anim = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: focused ? 1 : 0,
      friction: 6,
      tension: 120,
      useNativeDriver: true,
    }).start();
  }, [focused, anim]);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.08] });
  const iconSet = ICONS[route.name] || ICONS.Dashboard;

  return (
    <Pressable onPress={onPress} style={styles.tabBtn}>
      <Animated.View style={[styles.iconWrap, { transform: [{ translateY }, { scale }] }]}>
        {focused ? (
          <LinearGradient colors={palette.fabGradient} style={[styles.activeCircle, { borderColor: palette.bg }]}>
            <Ionicons name={iconSet.active} size={20} color="#FFFFFF" />
          </LinearGradient>
        ) : (
          <View style={styles.inactiveCircle}>
            <Ionicons name={iconSet.inactive} size={21} color={palette.textMuted} />
          </View>
        )}
      </Animated.View>
      <AppText
        variant="caption"
        style={[styles.label, { color: focused ? palette.primary : palette.textMuted }, focused && styles.labelActive]}
        numberOfLines={1}
      >
        {route.name}
      </AppText>
    </Pressable>
  );
}

function CustomTabBar({ state, navigation }) {
  const { colors: palette } = useThemeMode();
  return (
    <View style={[styles.outerWrap, { backgroundColor: palette.bg }]}>
      <View style={[styles.bar, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return <TabItem key={route.key} route={route} focused={focused} onPress={onPress} palette={palette} />;
        })}
      </View>
    </View>
  );
}

export default function TabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false, lazy: true }}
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
  outerWrap: {
    backgroundColor: colors.bg,
    paddingHorizontal: 12,
    paddingBottom: 8,
    paddingTop: 4,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    height: 68,
    paddingHorizontal: 6,
  },
  tabBtn: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.bg,
  },
  inactiveCircle: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 10.5,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: -2,
  },
  labelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
});
