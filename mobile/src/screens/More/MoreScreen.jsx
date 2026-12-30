import React, { useState } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import ScreenContainer from '../../components/layout/ScreenContainer';
import { Header, AppText, AlertDialog, FadeSlideIn, ScalePressable } from '../../components/common';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { colors, radius } from '../../theme';

const MENU_SECTIONS = [
  {
    title: 'MASTER MENU',
    items: [
      { key: 'categories', label: 'Categories', icon: 'pricetag-outline', color: colors.primary, route: 'Categories' },
      { key: 'payment-modes', label: 'Payment Modes', icon: 'card-outline', color: colors.accentTeal, route: 'PaymentModes' },
      { key: 'asset-classes', label: 'Asset Classes', icon: 'layers-outline', color: colors.accentPurple, route: 'AssetClasses' },
      { key: 'master-data', label: 'Master Data', icon: 'options-outline', color: colors.success, route: 'MasterData' },
      { key: 'yearly-history', label: 'Year History', icon: 'calendar-outline', color: colors.accentOrange, route: 'YearlyHistory' },
    ],
  },
];

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function MoreScreen({ navigation }) {
  const scrollRef = useScrollToTop();
  const { colors: palette, isDark } = useThemeMode();
  const { user } = useAuth();
  const [alertState, setAlertState] = useState({ visible: false });

  const initials = getInitials(user?.name);
  const cardGradient = isDark
    ? ['#1D2240', '#161A30']
    : ['#FFFFFF', '#F4F6FF'];
  const avatarGradient = isDark
    ? [palette.primary, palette.accentPurple || '#7C3AED']
    : [palette.primary, '#5B7CFF'];
  const chipBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.05)';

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
        <FadeSlideIn delay={0} style={styles.profileWrap}>
          <ScalePressable onPress={() => navigation.navigate('Profile')}>
            <View
              style={[
                styles.profileCardOuter,
                {
                  borderColor: isDark ? 'rgba(124, 92, 255, 0.28)' : 'rgba(79, 70, 229, 0.14)',
                  shadowColor: isDark ? '#000' : '#312E81',
                },
              ]}
            >
              <LinearGradient
                colors={cardGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.profileCard}
              >
                <View
                  pointerEvents="none"
                  style={[
                    styles.glowOrb,
                    {
                      backgroundColor: palette.primary,
                      opacity: isDark ? 0.14 : 0.08,
                    },
                  ]}
                />

                <View style={styles.profileRow}>
                  <LinearGradient
                    colors={avatarGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.avatar}
                  >
                    <AppText style={styles.avatarText}>{initials}</AppText>
                  </LinearGradient>

                  <View style={styles.profileInfo}>
                    <AppText style={[styles.profileName, { color: palette.text }]} numberOfLines={1}>
                      {user?.name || 'User'}
                    </AppText>
                    <AppText style={[styles.profileSub, { color: palette.textMuted }]} numberOfLines={1}>
                      {user?.email || user?.mobile || 'Tap to view profile'}
                    </AppText>
                    {user?.loggedInAs ? (
                      <View style={[styles.memberBadge, { backgroundColor: `${palette.accentTeal}1F` }]}>
                        <Ionicons name="people-outline" size={11} color={palette.accentTeal} />
                        <AppText style={[styles.memberText, { color: palette.accentTeal }]} numberOfLines={1}>
                          {user.loggedInAs}
                        </AppText>
                      </View>
                    ) : null}
                  </View>

                  <View style={[styles.chevronWrap, { backgroundColor: chipBg }]}>
                    <Ionicons name="chevron-forward" size={17} color={palette.textMuted} />
                  </View>
                </View>
              </LinearGradient>
            </View>
          </ScalePressable>
        </FadeSlideIn>

        {MENU_SECTIONS.map((section, sIdx) => (
          <FadeSlideIn key={section.title} delay={(sIdx + 1) * 60} style={styles.section}>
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
  profileWrap: {
    marginBottom: 22,
  },
  profileCardOuter: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 4,
  },
  profileCard: {
    padding: 14,
    position: 'relative',
    overflow: 'hidden',
  },
  glowOrb: {
    position: 'absolute',
    top: -36,
    right: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  profileInfo: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '700',
  },
  profileSub: {
    fontSize: 12.5,
  },
  memberBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 4,
  },
  memberText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  chevronWrap: {
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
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
