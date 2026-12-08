import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from '../common';
import { colors, radius } from '../../theme';

const ITEMS = [
  { label: 'Income', icon: 'piggy-bank-outline', family: 'mci', color: colors.success, route: 'IncomeTracker' },
  { label: 'Expenses', icon: 'trending-up-outline', color: colors.danger, route: 'ExpenseTracker' },
  { label: 'Assets', icon: 'briefcase-outline', color: colors.accentTeal, route: 'AssetPortfolio' },
  { label: 'Goals', icon: 'disc-outline', color: colors.primary, route: 'SavingsGoals' },
  { label: 'Plans', icon: 'checkbox-outline', color: colors.accentPurple, route: 'DailyPlans' },
  { label: 'Places', icon: 'location-outline', color: colors.accentOrange, route: 'VisitedPlaces' },
  { label: 'Books', icon: 'book-outline', color: '#EC4899', route: 'BooksLibrary' },
  { label: 'Analytics', icon: 'bar-chart-outline', color: colors.accentTeal, route: 'Insight' },
];

export default function QuickNavGrid({ onNavigate }) {
  return (
    <View style={styles.grid}>
      {ITEMS.map((item) => {
        const Icon = item.family === 'mci' ? MaterialCommunityIcons : Ionicons;
        return (
          <Pressable
            key={item.route}
            onPress={() => onNavigate(item.route)}
            style={({ pressed }) => [styles.tile, pressed && styles.tilePressed]}
          >
            <View style={[styles.badge, { backgroundColor: `${item.color}20` }]}>
              <Icon name={item.icon} size={19} color={item.color} />
            </View>
            <AppText variant="caption" style={styles.label} numberOfLines={1}>
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 8,
    rowGap: 10,
    marginBottom: 16,
  },
  tile: {
    width: '23.2%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: 11,
    alignItems: 'center',
  },
  tilePressed: {
    backgroundColor: colors.surfaceAlt,
  },
  badge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  label: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
  },
});
