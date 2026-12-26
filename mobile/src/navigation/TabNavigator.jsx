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
import CategoriesScreen from '../screens/Categories/CategoriesScreen';
import PaymentModesScreen from '../screens/PaymentModes/PaymentModesScreen';
import AssetPortfolioScreen from '../screens/AssetPortfolio/AssetPortfolioScreen';
import AssetClassesScreen from '../screens/AssetClasses/AssetClassesScreen';
import SavingsGoalsScreen from '../screens/SavingsGoals/SavingsGoalsScreen';
import VisitedPlacesScreen from '../screens/VisitedPlaces/VisitedPlacesScreen';
import BooksLibraryScreen from '../screens/BooksLibrary/BooksLibraryScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import MasterDataScreen from '../screens/Masters/MasterDataScreen';
import InterestLedgerScreen from '../screens/InterestLedger/InterestLedgerScreen';
import { AppText } from '../components/common';
import { useThemeMode } from '../context/ThemeContext';

const Tab = createBottomTabNavigator();
const MAIN_TABS = ['Dashboard', 'Income', 'Expenses', 'Plans', 'More'];
const ICONS = {
  Dashboard: { active: 'home', inactive: 'home-outline' },
  Income: { active: 'cash', inactive: 'cash-outline' },
  Expenses: { active: 'receipt', inactive: 'receipt-outline' },
  Plans: { active: 'today', inactive: 'today-outline' },
  More: { active: 'grid', inactive: 'grid-outline' },
};

const PARENT_TAB = {
  IncomeTracker: 'Income',
  ExpenseTracker: 'Expenses',
  DailyPlans: 'Plans',
  Categories: 'More',
  PaymentModes: 'More',
  AssetPortfolio: 'More',
  AssetClasses: 'More',
  SavingsGoals: 'More',
  VisitedPlaces: 'More',
  BooksLibrary: 'More',
  MasterData: 'More',
  InterestLedger: 'More',
  Profile: 'Dashboard',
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
  const activeRouteName = state.routes[state.index]?.name;
  const highlightedTab = MAIN_TABS.includes(activeRouteName)
    ? activeRouteName
    : PARENT_TAB[activeRouteName] || 'More';
  const visibleRoutes = state.routes.filter((r) => MAIN_TABS.includes(r.name));

  return (
    <View style={[styles.outerWrap, { backgroundColor: palette.bg }]}>
      <View style={[styles.bar, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        {visibleRoutes.map((route) => {
          const focused = route.name === highlightedTab;
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (activeRouteName !== route.name && !event.defaultPrevented) {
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
      backBehavior="history"
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false, lazy: true }}
    >
      <Tab.Screen name="Dashboard" component={WelcomeScreen} />
      <Tab.Screen name="Income" component={IncomeTrackerScreen} />
      <Tab.Screen name="Expenses" component={ExpenseTrackerScreen} />
      <Tab.Screen name="Plans" component={DailyPlansScreen} />
      <Tab.Screen name="More" component={MoreScreen} />

      {/* Secondary pages kept inside TabNavigator so bottom nav stays visible everywhere */}
      <Tab.Screen name="Categories" component={CategoriesScreen} />
      <Tab.Screen name="PaymentModes" component={PaymentModesScreen} />
      <Tab.Screen name="IncomeTracker" component={IncomeTrackerScreen} />
      <Tab.Screen name="ExpenseTracker" component={ExpenseTrackerScreen} />
      <Tab.Screen name="AssetPortfolio" component={AssetPortfolioScreen} />
      <Tab.Screen name="AssetClasses" component={AssetClassesScreen} />
      <Tab.Screen name="SavingsGoals" component={SavingsGoalsScreen} />
      <Tab.Screen name="DailyPlans" component={DailyPlansScreen} />
      <Tab.Screen name="VisitedPlaces" component={VisitedPlacesScreen} />
      <Tab.Screen name="BooksLibrary" component={BooksLibraryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      <Tab.Screen name="MasterData" component={MasterDataScreen} />
      <Tab.Screen name="InterestLedger" component={InterestLedgerScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    paddingHorizontal: 12,
    paddingBottom: 8,
    paddingTop: 4,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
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
    marginTop: -2,
  },
  labelActive: {
    fontWeight: '700',
  },
});
