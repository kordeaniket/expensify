import React, { useEffect, useRef } from 'react';
import { View, ScrollView, Pressable, Animated, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import WelcomeScreen from '../screens/Welcome/WelcomeScreen';
import IncomeTrackerScreen from '../screens/IncomeTracker/IncomeTrackerScreen';
import ExpenseTrackerScreen from '../screens/ExpenseTracker/ExpenseTrackerScreen';
import InterestLedgerScreen from '../screens/InterestLedger/InterestLedgerScreen';
import AssetPortfolioScreen from '../screens/AssetPortfolio/AssetPortfolioScreen';
import SavingsGoalsScreen from '../screens/SavingsGoals/SavingsGoalsScreen';
import DailyPlansScreen from '../screens/DailyPlans/DailyPlansScreen';
import VisitedPlacesScreen from '../screens/VisitedPlaces/VisitedPlacesScreen';
import BooksLibraryScreen from '../screens/BooksLibrary/BooksLibraryScreen';
import DocumentsScreen from '../screens/Documents/DocumentsScreen';
import DietScreen from '../screens/Diet/DietScreen';
import TradesScreen from '../screens/Trades/TradesScreen';
import YearlyHistoryScreen from '../screens/YearlyHistory/YearlyHistoryScreen';
import MoreScreen from '../screens/More/MoreScreen';
import CategoriesScreen from '../screens/Categories/CategoriesScreen';
import PaymentModesScreen from '../screens/PaymentModes/PaymentModesScreen';
import AssetClassesScreen from '../screens/AssetClasses/AssetClassesScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import MasterDataScreen from '../screens/Masters/MasterDataScreen';
import { AppText } from '../components/common';
import { useThemeMode } from '../context/ThemeContext';

const Tab = createBottomTabNavigator();
const TAB_WIDTH = 68;

const MAIN_TABS = [
  'Dashboard',
  'Income',
  'Expenses',
  'Interest',
  'Assets',
  'Goals',
  'Plans',
  'Places',
  'Books',
  'Docs',
  'Diet',
  'Trades',
  'More',
];

const ICONS = {
  Dashboard: { active: 'home', inactive: 'home-outline' },
  Income: { active: 'cash', inactive: 'cash-outline' },
  Expenses: { active: 'receipt', inactive: 'receipt-outline' },
  Interest: { active: 'people', inactive: 'people-outline' },
  Assets: { active: 'briefcase', inactive: 'briefcase-outline' },
  Goals: { active: 'disc', inactive: 'disc-outline' },
  Plans: { active: 'today', inactive: 'today-outline' },
  Places: { active: 'location', inactive: 'location-outline' },
  Books: { active: 'book', inactive: 'book-outline' },
  Docs: { active: 'folder', inactive: 'folder-outline' },
  Diet: { active: 'nutrition', inactive: 'nutrition-outline' },
  Trades: { active: 'trending-up', inactive: 'trending-up-outline' },
  More: { active: 'grid', inactive: 'grid-outline' },
};

const PARENT_TAB = {
  IncomeTracker: 'Income',
  ExpenseTracker: 'Expenses',
  InterestLedger: 'Interest',
  AssetPortfolio: 'Assets',
  SavingsGoals: 'Goals',
  DailyPlans: 'Plans',
  VisitedPlaces: 'Places',
  BooksLibrary: 'Books',
  Documents: 'Docs',
  DietManagement: 'Diet',
  TradeLog: 'Trades',
  YearlyHistory: 'More',
  Categories: 'More',
  PaymentModes: 'More',
  AssetClasses: 'More',
  MasterData: 'More',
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

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -7] });
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.06] });
  const iconSet = ICONS[route.name] || ICONS.Dashboard;

  return (
    <Pressable onPress={onPress} style={styles.tabBtn}>
      <Animated.View style={[styles.iconWrap, { transform: [{ translateY }, { scale }] }]}>
        {focused ? (
          <LinearGradient colors={palette.fabGradient} style={[styles.activeCircle, { borderColor: palette.bg }]}>
            <Ionicons name={iconSet.active} size={19} color="#FFFFFF" />
          </LinearGradient>
        ) : (
          <View style={styles.inactiveCircle}>
            <Ionicons name={iconSet.inactive} size={20} color={palette.textMuted} />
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
  const scrollRef = useRef(null);
  const activeRouteName = state.routes[state.index]?.name;
  const highlightedTab = MAIN_TABS.includes(activeRouteName)
    ? activeRouteName
    : PARENT_TAB[activeRouteName] || 'More';
  const visibleRoutes = state.routes.filter((r) => MAIN_TABS.includes(r.name));
  const activeTabIndex = visibleRoutes.findIndex((r) => r.name === highlightedTab);

  useEffect(() => {
    if (activeTabIndex >= 0 && typeof scrollRef.current?.scrollTo === 'function') {
      const targetX = Math.max(0, activeTabIndex * TAB_WIDTH - TAB_WIDTH * 2);
      scrollRef.current.scrollTo({ x: targetX, animated: true });
    }
  }, [activeTabIndex]);

  return (
    <View style={[styles.outerWrap, { backgroundColor: palette.bg }]}>
      <View style={[styles.bar, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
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
        </ScrollView>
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
      {/* All General menus + Dashboard + More (Masters) */}
      <Tab.Screen name="Dashboard" component={WelcomeScreen} />
      <Tab.Screen name="Income" component={IncomeTrackerScreen} />
      <Tab.Screen name="Expenses" component={ExpenseTrackerScreen} />
      <Tab.Screen name="Interest" component={InterestLedgerScreen} />
      <Tab.Screen name="Assets" component={AssetPortfolioScreen} />
      <Tab.Screen name="Goals" component={SavingsGoalsScreen} />
      <Tab.Screen name="Plans" component={DailyPlansScreen} />
      <Tab.Screen name="Places" component={VisitedPlacesScreen} />
      <Tab.Screen name="Books" component={BooksLibraryScreen} />
      <Tab.Screen name="Docs" component={DocumentsScreen} />
      <Tab.Screen name="Diet" component={DietScreen} />
      <Tab.Screen name="Trades" component={TradesScreen} />
      <Tab.Screen name="More" component={MoreScreen} />

      {/* Route aliases & Master/Profile screens kept inside TabNavigator so bottom bar stays visible */}
      <Tab.Screen name="IncomeTracker" component={IncomeTrackerScreen} />
      <Tab.Screen name="ExpenseTracker" component={ExpenseTrackerScreen} />
      <Tab.Screen name="InterestLedger" component={InterestLedgerScreen} />
      <Tab.Screen name="AssetPortfolio" component={AssetPortfolioScreen} />
      <Tab.Screen name="SavingsGoals" component={SavingsGoalsScreen} />
      <Tab.Screen name="DailyPlans" component={DailyPlansScreen} />
      <Tab.Screen name="VisitedPlaces" component={VisitedPlacesScreen} />
      <Tab.Screen name="BooksLibrary" component={BooksLibraryScreen} />
      <Tab.Screen name="Documents" component={DocumentsScreen} />
      <Tab.Screen name="DietManagement" component={DietScreen} />
      <Tab.Screen name="TradeLog" component={TradesScreen} />
      <Tab.Screen name="YearlyHistory" component={YearlyHistoryScreen} />
      <Tab.Screen name="Categories" component={CategoriesScreen} />
      <Tab.Screen name="PaymentModes" component={PaymentModesScreen} />
      <Tab.Screen name="AssetClasses" component={AssetClassesScreen} />
      <Tab.Screen name="MasterData" component={MasterDataScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    paddingHorizontal: 10,
    paddingBottom: 8,
    paddingTop: 4,
  },
  bar: {
    borderWidth: 1,
    borderRadius: 24,
    height: 68,
    overflow: 'hidden',
  },
  scrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  tabBtn: {
    width: TAB_WIDTH,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  inactiveCircle: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: -2,
  },
  labelActive: {
    fontWeight: '700',
  },
});
