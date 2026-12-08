import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import TabNavigator from './TabNavigator';
import LoginScreen from '../screens/Auth/LoginScreen';
import AddTransactionScreen from '../screens/AddTransaction/AddTransactionScreen';
import CategoriesScreen from '../screens/Categories/CategoriesScreen';
import PaymentModesScreen from '../screens/PaymentModes/PaymentModesScreen';
import IncomeTrackerScreen from '../screens/IncomeTracker/IncomeTrackerScreen';
import ExpenseTrackerScreen from '../screens/ExpenseTracker/ExpenseTrackerScreen';
import AssetPortfolioScreen from '../screens/AssetPortfolio/AssetPortfolioScreen';
import AssetClassesScreen from '../screens/AssetClasses/AssetClassesScreen';
import SavingsGoalsScreen from '../screens/SavingsGoals/SavingsGoalsScreen';
import DailyPlansScreen from '../screens/DailyPlans/DailyPlansScreen';
import VisitedPlacesScreen from '../screens/VisitedPlaces/VisitedPlacesScreen';
import BooksLibraryScreen from '../screens/BooksLibrary/BooksLibraryScreen';
import InsightScreen from '../screens/Insight/InsightScreen';
import { colors } from '../theme';

const Stack = createNativeStackNavigator();
const navTheme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: colors.bg } };

export default function RootNavigator() {
  const { token, ready } = useAuth();
  if (!ready) return null;
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        {token ? (
          <>
            <Stack.Screen name="Tabs" component={TabNavigator} />
            <Stack.Screen name="AddTransaction" component={AddTransactionScreen} options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="Categories" component={CategoriesScreen} />
            <Stack.Screen name="PaymentModes" component={PaymentModesScreen} />
            <Stack.Screen name="IncomeTracker" component={IncomeTrackerScreen} />
            <Stack.Screen name="ExpenseTracker" component={ExpenseTrackerScreen} />
            <Stack.Screen name="AssetPortfolio" component={AssetPortfolioScreen} />
            <Stack.Screen name="AssetClasses" component={AssetClassesScreen} />
            <Stack.Screen name="SavingsGoals" component={SavingsGoalsScreen} />
            <Stack.Screen name="DailyPlans" component={DailyPlansScreen} />
            <Stack.Screen name="VisitedPlaces" component={VisitedPlacesScreen} />
            <Stack.Screen name="BooksLibrary" component={BooksLibraryScreen} />
            <Stack.Screen name="Insight" component={InsightScreen} />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
