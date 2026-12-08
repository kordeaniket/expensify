import React, { useEffect, useRef } from 'react';
import { View, Pressable, Animated, Dimensions, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import WelcomeScreen from '../screens/Welcome/WelcomeScreen';
import IncomeTrackerScreen from '../screens/IncomeTracker/IncomeTrackerScreen';
import ExpenseTrackerScreen from '../screens/ExpenseTracker/ExpenseTrackerScreen';
import DailyPlansScreen from '../screens/DailyPlans/DailyPlansScreen';
import MoreScreen from '../screens/More/MoreScreen';
import { AppText } from '../components/common';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();
const ICONS = {
  Dashboard: { active: 'grid', inactive: 'grid-outline' },
  Income: { active: 'arrow-down-circle', inactive: 'arrow-down-circle-outline' },
  Expenses: { active: 'trending-up', inactive: 'trending-up-outline' },
  Plans: { active: 'checkbox', inactive: 'checkbox-outline' },
  More: { active: 'apps', inactive: 'apps-outline' },
};

const BAR_PADDING = 10;
const TAB_WIDTH = (Dimensions.get('window').width - BAR_PADDING * 2) / 5;

function TabItem({ route, focused, onPress }) {
  const scale = useRef(new Animated.Value(focused ? 1.12 : 1)).current;
  const lift = useRef(new Animated.Value(focused ? -2 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: focused ? 1.12 : 1,
        friction: 6,
        tension: 110,
        useNativeDriver: true,
      }),
      Animated.spring(lift, {
        toValue: focused ? -2 : 0,
        friction: 6,
        tension: 110,
        useNativeDriver: true,
      }),
    ]).start();
  }, [focused, scale, lift]);

  const iconSet = ICONS[route.name] || ICONS.Dashboard;

  return (
    <Pressable onPress={onPress} style={styles.tabBtn}>
      <Animated.View style={{ transform: [{ scale }, { translateY: lift }], alignItems: 'center' }}>
        <Ionicons
          name={focused ? iconSet.active : iconSet.inactive}
          size={21}
          color={focused ? colors.primary : colors.textMuted}
        />
        <AppText
          variant="caption"
          style={[styles.label, focused && styles.labelActive]}
          numberOfLines={1}
        >
          {route.name}
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

function AnimatedTabBar({ state, navigation }) {
  const translateX = useRef(new Animated.Value(state.index * TAB_WIDTH)).current;

  useEffect(() => {
    Animated.spring(translateX, {
      toValue: state.index * TAB_WIDTH,
      friction: 7,
      tension: 95,
      useNativeDriver: true,
    }).start();
  }, [state.index, translateX]);

  return (
    <View style={styles.outerWrap}>
      <View style={styles.bar}>
        <Animated.View
          style={[
            styles.activePill,
            { width: TAB_WIDTH - 8, transform: [{ translateX }] },
          ]}
        >
          <View style={styles.topAccent} />
        </Animated.View>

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

          return <TabItem key={route.key} route={route} focused={focused} onPress={onPress} />;
        })}
      </View>
    </View>
  );
}

export default function TabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <AnimatedTabBar {...props} />}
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
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    height: 72,
    paddingHorizontal: BAR_PADDING,
    position: 'relative',
  },
  activePill: {
    position: 'absolute',
    left: BAR_PADDING + 4,
    top: 8,
    bottom: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(242, 185, 59, 0.14)',
    alignItems: 'center',
  },
  topAccent: {
    width: 24,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  tabBtn: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 10.5,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 3,
  },
  labelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
});
