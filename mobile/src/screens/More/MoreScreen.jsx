import React, { useState } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import ScreenContainer from '../../components/layout/ScreenContainer';
import { Header, AppText, AlertDialog, FadeSlideIn, ScalePressable } from '../../components/common';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
import { colors, radius } from '../../theme';

const MENU_SECTIONS = [
  {
    title: 'GENERAL',
    items: [
      { key: 'income-tracker', label: 'Income Tracker', icon: 'piggy-bank-outline', family: 'mci', color: colors.success, route: 'IncomeTracker' },
      { key: 'expense-tracker', label: 'Expense Tracker', icon: 'trending-up-outline', color: colors.danger, route: 'ExpenseTracker' },
      { key: 'interest-ledger', label: 'Interest Ledger', icon: 'cash-outline', color: colors.primary, route: 'InterestLedger' },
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
  const scrollRef = useScrollToTop();
  const { colors: palette } = useThemeMode();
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
      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {MENU_SECTIONS.map((section, sIdx) => (
          <FadeSlideIn key={section.title} delay={sIdx * 60} style={styles.section}>
            <View style={styles.sectionHeader}>
              <AppText variant="caption" style={[styles.sectionTitle, { color: palette.textMuted }]}>
                {section.title}
              </AppText>
              <View style={[styles.countPill, { backgroundColor: palette.surfaceAlt }]}>
                <AppText variant="caption" style={[styles.countText, { color: palette.primary }]}>
                  {section.items.length}
                </AppText>
              </View>
            </View>

            <View style={styles.grid}>
              {section.items.map((item, idx) => {
                const IconComponent = item.family === 'mci' ? MaterialCommunityIcons : Ionicons;

                return (
                  <FadeSlideIn
                    key={item.key}
                    delay={sIdx * 60 + idx * 35}
                    distance={10}
                    style={styles.tileWrap}
                  >
                    <ScalePressable
                      onPress={() => handlePress(item)}
                      style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
                    >
                      <View
                        style={[
                          styles.iconBadge,
                          {
                            backgroundColor: `${item.color}1E`,
                            borderColor: `${item.color}40`,
                          },
                        ]}
                      >
                        <IconComponent name={item.icon} size={23} color={item.color} />
                      </View>
                      <AppText style={[styles.label, { color: palette.text }]} numberOfLines={2}>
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
    marginBottom: 22,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.3,
  },
  countPill: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  countText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 10,
    rowGap: 12,
  },
  tileWrap: {
    width: '31.3%',
  },
  card: {
    width: '100%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  label: {
    fontSize: 12.5,
    lineHeight: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
