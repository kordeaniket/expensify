import React, { useState } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import ScreenContainer from '../../components/layout/ScreenContainer';
import { Header, AppText, AlertDialog, FadeSlideIn, ScalePressable } from '../../components/common';
import { colors } from '../../theme';

const MENU_SECTIONS = [
  {
    title: 'GENERAL',
    items: [
      { key: 'income-tracker', label: 'Income Tracker', icon: 'piggy-bank-outline', family: 'mci', color: colors.success, route: 'IncomeTracker' },
      { key: 'expense-tracker', label: 'Expense Tracker', icon: 'trending-up-outline', color: colors.danger, route: 'ExpenseTracker' },
      { key: 'asset-portfolio', label: 'Asset Portfolio', icon: 'briefcase-outline', color: colors.accentTeal, route: 'AssetPortfolio' },
      { key: 'savings-goals', label: 'Savings Goals', icon: 'disc-outline', color: colors.primary, route: 'SavingsGoals' },
      { key: 'daily-plans', label: 'Daily Plans', icon: 'checkbox-outline', color: colors.accentPurple, route: 'DailyPlans' },
      { key: 'visited-places', label: 'Visited Places', icon: 'location-outline', color: colors.accentOrange, route: 'VisitedPlaces' },
      { key: 'books-library', label: 'Books Library', icon: 'book-outline', color: '#EC4899', route: 'BooksLibrary' },
    ],
  },
  {
    title: 'MASTER MENU',
    items: [
      { key: 'categories', label: 'Categories', icon: 'pricetag-outline', color: colors.primary, route: 'Categories' },
      { key: 'payment-modes', label: 'Payment Modes', icon: 'card-outline', color: colors.accentTeal, route: 'PaymentModes' },
      { key: 'asset-classes', label: 'Asset Classes', icon: 'layers-outline', color: colors.accentPurple, route: 'AssetClasses' },
      { key: 'master-data', label: 'Master Data', icon: 'options-outline', color: colors.success, route: 'MasterData' },
    ],
  },
];

export default function MoreScreen({ navigation }) {
  const [alertState, setAlertState] = useState({ visible: false });

  const handlePress = (item) => {
    if (item.route) {
      navigation.navigate(item.route);
      return;
    }
    setAlertState({
      visible: true,
      type: 'info',
      title: item.label,
      message: `${item.label} module is coming soon.`,
      confirmText: 'OK',
      onConfirm: () => setAlertState({ visible: false }),
    });
  };

  return (
    <ScreenContainer>
      <Header title="More" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {MENU_SECTIONS.map((section, sIdx) => (
          <FadeSlideIn key={section.title} delay={sIdx * 60} style={styles.section}>
            <AppText variant="caption" style={styles.sectionTitle}>
              {section.title}
            </AppText>
            <View style={styles.grid}>
              {section.items.map((item, idx) => {
                const IconComponent = item.family === 'mci' ? MaterialCommunityIcons : Ionicons;

                return (
                  <FadeSlideIn
                    key={item.key}
                    delay={sIdx * 60 + idx * 35}
                    distance={10}
                    style={{ width: '23.2%' }}
                  >
                    <ScalePressable
                      onPress={() => handlePress(item)}
                      style={[styles.card, item.danger && styles.cardDanger]}
                    >
                      <View style={[styles.iconBadge, { backgroundColor: `${item.color}20` }]}>
                        <IconComponent name={item.icon} size={20} color={item.color} />
                      </View>
                      <AppText style={[styles.label, item.danger && styles.labelDanger]} numberOfLines={2}>
                        {item.label}
                      </AppText>
                    </ScalePressable>
                  </FadeSlideIn>
                );
              })}
            </View>
          </FadeSlideIn>
        ))}
      </ScrollView>
      <AlertDialog {...alertState} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 8,
    rowGap: 10,
  },
  card: {
    width: '100%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  cardDanger: {
    borderColor: 'rgba(255, 92, 92, 0.35)',
  },
  cardPressed: {
    backgroundColor: colors.surfaceAlt,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  label: {
    color: colors.text,
    fontSize: 11.5,
    lineHeight: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  labelDanger: {
    color: colors.danger,
  },
});
