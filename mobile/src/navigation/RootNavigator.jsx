import React, { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { NavigationContainer, DarkTheme, DefaultTheme, useNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { useThemeMode } from '../context/ThemeContext';
import { onNetworkError } from '../services/api';
import AlertDialog from '../components/common/AlertDialog';
import TabNavigator from './TabNavigator';
import LoginScreen from '../screens/Auth/LoginScreen';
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
import ProfileScreen from '../screens/Profile/ProfileScreen';
import MasterDataScreen from '../screens/Masters/MasterDataScreen';
import OnboardingScreen from '../screens/Onboarding/OnboardingScreen';
import InterestLedgerScreen from '../screens/InterestLedger/InterestLedgerScreen';
import { colors } from '../theme';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { token, ready, onboardingSeen } = useAuth();
  const { isDark } = useThemeMode();
  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  const navTheme = { ...baseTheme, colors: { ...baseTheme.colors, background: colors.bg } };
  const navigationRef = useNavigationContainerRef();
  const [exitVisible, setExitVisible] = useState(false);
  const [offlineVisible, setOfflineVisible] = useState(false);

  useEffect(() => onNetworkError(() => setOfflineVisible(true)), []);

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready]);

  useEffect(() => {
    const onBackPress = () => {
      if (exitVisible) {
        setExitVisible(false);
        return true;
      }
      if (navigationRef.isReady() && navigationRef.canGoBack()) {
        return false;
      }
      setExitVisible(true);
      return true;
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [exitVisible, navigationRef]);

  if (!ready) return null;
  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        {token ? (
          <>
            <Stack.Screen name="Tabs" component={TabNavigator} />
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
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="MasterData" component={MasterDataScreen} />
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
            <Stack.Screen name="InterestLedger" component={InterestLedgerScreen} />
          </>
        ) : onboardingSeen ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        )}
      </Stack.Navigator>
      <AlertDialog
        visible={exitVisible}
        type="warning"
        title="Exit App"
        message="Do you want to exit the application or stay?"
        cancelText="Stay"
        confirmText="Exit"
        onCancel={() => setExitVisible(false)}
        onConfirm={() => {
          setExitVisible(false);
          BackHandler.exitApp();
        }}
      />
      <AlertDialog
        visible={offlineVisible}
        type="warning"
        icon="cloud-offline-outline"
        title="No Internet Connection"
        message="You are currently offline. Please turn on Wi-Fi or mobile data to access your data."
        confirmText="OK"
        onConfirm={() => setOfflineVisible(false)}
      />
    </NavigationContainer>
  );
}
