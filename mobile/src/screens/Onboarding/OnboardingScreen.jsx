import React, { useRef, useState } from 'react';
import { View, Animated, Dimensions, Pressable, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ScreenContainer from '../../components/layout/ScreenContainer';
import { AppText, Button } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { colors, radius } from '../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SLIDES = [
  {
    key: 'dashboard',
    step: '01 / 05 • SMART DASHBOARD',
    title: 'All Your Finances at a Glance',
    description:
      'Monitor your Net Worth, Cash Balance, Income vs Expense comparisons, and top spending categories in real time.',
    icon: 'grid-outline',
    accent: colors.primary,
    highlights: [
      { icon: 'stats-chart-outline', text: 'Monthly Income vs Expense Bar Charts' },
      { icon: 'pie-chart-outline', text: 'Top Expense Category Rings' },
      { icon: 'funnel-outline', text: 'Dynamic Today, Week, Month & Year Filters' },
    ],
  },
  {
    key: 'income-expense',
    step: '02 / 05 • DAILY TRACKERS',
    title: 'Effortless Income & Expense Tracking',
    description:
      'Log salaries, freelance earnings, and daily spending with custom Categories, Subcategories, and Payment Modes.',
    icon: 'receipt-outline',
    accent: colors.success,
    highlights: [
      { icon: 'piggy-bank-outline', family: 'mci', text: 'Salary, Freelance & Account Credits' },
      { icon: 'pricetag-outline', text: 'Custom Categories & Subcategories' },
      { icon: 'card-outline', text: 'UPI, Credit Card, Debit Card & Cash Modes' },
    ],
  },
  {
    key: 'assets-goals',
    step: '03 / 05 • WEALTH & GOALS',
    title: 'Grow Assets & Reach Savings Goals',
    description:
      'Track your entire Asset Portfolio across asset classes and stay on top of every Savings Goal milestone.',
    icon: 'briefcase-outline',
    accent: colors.accentTeal,
    highlights: [
      { icon: 'layers-outline', text: 'FD, Mutual Funds, Stocks, Gold & Real Estate' },
      { icon: 'disc-outline', text: 'Savings Progress & Suggested Monthly Target' },
      { icon: 'cash-outline', text: 'Quick Deposit & Withdrawal History' },
    ],
  },
  {
    key: 'plans-lifestyle',
    step: '04 / 05 • PLANS & LIFESTYLE',
    title: 'Daily Plans, Places & Books',
    description:
      'Organize your day with time slots and checklists, save travel memories, and track your reading progress.',
    icon: 'checkbox-outline',
    accent: colors.accentPurple,
    highlights: [
      { icon: 'calendar-outline', text: 'Daily Plans with Subtasks & Budgets' },
      { icon: 'location-outline', text: 'Visited Places, Ratings & Trip Spend' },
      { icon: 'book-outline', text: 'Books Library with Page Progress Tracker' },
    ],
  },
  {
    key: 'family-masters',
    step: '05 / 05 • FAMILY & MASTERS',
    title: 'Shared Family Access & Custom Masters',
    description:
      'Add family members with their mobile number for shared login, and tailor every master list to your daily routine.',
    icon: 'people-outline',
    accent: colors.accentOrange,
    highlights: [
      { icon: 'call-outline', text: 'Sign In Using Mobile Number' },
      { icon: 'people-outline', text: 'Family Member Shared Account Login' },
      { icon: 'options-outline', text: 'Customizable Categories, Modes & Masters' },
    ],
  },
];

function SlideItem({ item, index, scrollX }) {
  const inputRange = [(index - 1) * SCREEN_WIDTH, index * SCREEN_WIDTH, (index + 1) * SCREEN_WIDTH];

  const iconScale = scrollX.interpolate({
    inputRange,
    outputRange: [0.75, 1, 0.75],
    extrapolate: 'clamp',
  });
  const translateY = scrollX.interpolate({
    inputRange,
    outputRange: [30, 0, 30],
    extrapolate: 'clamp',
  });
  const opacity = scrollX.interpolate({
    inputRange,
    outputRange: [0.35, 1, 0.35],
    extrapolate: 'clamp',
  });

  return (
    <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
      <Animated.View
        style={[
          styles.heroWrap,
          { opacity, transform: [{ scale: iconScale }, { translateY }] },
        ]}
      >
        <View style={[styles.outerRing, { borderColor: `${item.accent}35` }]}>
          <LinearGradient
            colors={[`${item.accent}35`, `${item.accent}12`]}
            style={[styles.iconCircle, { borderColor: `${item.accent}70` }]}
          >
            <Ionicons name={item.icon} size={56} color={item.accent} />
          </LinearGradient>
        </View>
      </Animated.View>

      <Animated.View style={[styles.textBlock, { opacity, transform: [{ translateY }] }]}>
        <View style={[styles.stepPill, { backgroundColor: `${item.accent}1E` }]}>
          <AppText variant="caption" style={[styles.stepText, { color: item.accent }]}>
            {item.step}
          </AppText>
        </View>

        <AppText variant="h1" style={styles.title}>
          {item.title}
        </AppText>
        <AppText style={styles.description}>{item.description}</AppText>

        <View style={styles.highlightList}>
          {item.highlights.map((h, i) => {
            const Icon = h.family === 'mci' ? MaterialCommunityIcons : Ionicons;
            return (
              <View key={i} style={styles.highlightRow}>
                <View style={[styles.highlightIcon, { backgroundColor: `${item.accent}1E` }]}>
                  <Icon name={h.icon} size={17} color={item.accent} />
                </View>
                <AppText style={styles.highlightText}>{h.text}</AppText>
              </View>
            );
          })}
        </View>
      </Animated.View>
    </View>
  );
}

export default function OnboardingScreen({ navigation }) {
  const { completeOnboarding } = useAuth();
  const listRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [activeIndex, setActiveIndex] = useState(0);

  const isLast = activeIndex === SLIDES.length - 1;

  const finish = async () => {
    await completeOnboarding();
    if (navigation?.canGoBack()) {
      navigation.goBack();
    }
  };

  const handleNext = () => {
    if (isLast) {
      finish();
    } else {
      listRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
    }
  };

  const onViewRef = useRef(({ viewableItems }) => {
    if (viewableItems?.length > 0 && viewableItems[0].index !== null) {
      setActiveIndex(viewableItems[0].index);
    }
  });

  return (
    <ScreenContainer>
      <View style={styles.topBar}>
        <AppText variant="caption" style={styles.brand}>EXPENSIFY</AppText>
        <Pressable onPress={finish} hitSlop={10}>
          <AppText variant="caption" style={styles.skipText}>
            {isLast ? '' : 'Skip'}
          </AppText>
        </Pressable>
      </View>

      <Animated.FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onViewableItemsChanged={onViewRef.current}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        renderItem={({ item, index }) => (
          <SlideItem item={item} index={index} scrollX={scrollX} />
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dotsRow}>
          {SLIDES.map((s, idx) => {
            const inputRange = [
              (idx - 1) * SCREEN_WIDTH,
              idx * SCREEN_WIDTH,
              (idx + 1) * SCREEN_WIDTH,
            ];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [8, 26, 8],
              extrapolate: 'clamp',
            });
            const dotOpacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.35, 1, 0.35],
              extrapolate: 'clamp',
            });

            return (
              <Animated.View
                key={s.key}
                style={[
                  styles.dot,
                  {
                    width: dotWidth,
                    opacity: dotOpacity,
                    backgroundColor: idx === activeIndex ? s.accent : colors.textMuted,
                  },
                ]}
              />
            );
          })}
        </View>

        <Button
          title={isLast ? 'Get Started' : 'Next'}
          icon={isLast ? 'checkmark-circle-outline' : 'arrow-forward-outline'}
          onPress={handleNext}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 6,
  },
  brand: {
    color: colors.primary,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  skipText: {
    color: colors.textMuted,
    fontWeight: '700',
    fontSize: 13,
  },
  slide: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  heroWrap: {
    alignItems: 'center',
    marginBottom: 24,
  },
  outerRing: {
    width: 146,
    height: 146,
    borderRadius: 73,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 114,
    height: 114,
    borderRadius: 57,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    alignItems: 'center',
  },
  stepPill: {
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 12,
  },
  stepText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  title: {
    textAlign: 'center',
    fontSize: 24,
    lineHeight: 30,
    marginBottom: 10,
  },
  description: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 22,
  },
  highlightList: {
    width: '100%',
    gap: 10,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  highlightIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  highlightText: {
    fontSize: 13.5,
    fontWeight: '600',
    flex: 1,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 8,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginBottom: 18,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
});
