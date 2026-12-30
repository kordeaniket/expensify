import React, { useState } from 'react';
import { View, FlatList, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ScreenContainer from '../../components/layout/ScreenContainer';
import { Header, AppText, Input, Button, AlertDialog, Loader, FadeSlideIn } from '../../components/common';
import PlaceCard from '../../components/places/PlaceCard';
import PlaceFormModal from '../../components/places/PlaceFormModal';
import useFetch from '../../hooks/useFetch';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
import {
  getVisitedPlaces,
  getVisitedPlaceSummary,
  createVisitedPlace,
  updateVisitedPlace,
  toggleFavoritePlace,
  deleteVisitedPlace,
} from '../../services/visitedPlaceService';
import { getMasters } from '../../services/masterService';
import { formatCurrencyExact } from '../../utils/format';
import { colors, radius } from '../../theme';

export default function VisitedPlacesScreen({ navigation }) {
  const listRef = useScrollToTop();
  const { colors: palette, isDark } = useThemeMode();
  const [filterKey, setFilterKey] = useState('All');
  const [search, setSearch] = useState('');

  const { data: catItems } = useFetch(() => getMasters({ group: 'place_category' }));
  const filterCats = ['All', 'Favorites', ...(catItems || []).map((c) => c.name)];

  const places = useFetch(
    () =>
      getVisitedPlaces({
        ...(filterKey === 'Favorites' ? { favorite: 'true' } : { category: filterKey }),
        search,
      }),
    [filterKey, search]
  );
  const summary = useFetch(getVisitedPlaceSummary);

  const [formVisible, setFormVisible] = useState(false);
  const [editingPlace, setEditingPlace] = useState(null);
  const [saving, setSaving] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const refreshAll = () => {
    places.reload();
    summary.reload();
  };

  const openCreate = () => {
    setEditingPlace(null);
    setFormVisible(true);
  };

  const openEdit = (place) => {
    setEditingPlace(place);
    setFormVisible(true);
  };

  const handleSave = async (payload) => {
    if (!payload.name) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Place Name Required',
        message: 'Please enter the name of the place you visited.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
      return;
    }

    setSaving(true);
    try {
      if (editingPlace) {
        await updateVisitedPlace(editingPlace._id, payload);
      } else {
        await createVisitedPlace(payload);
      }
      setFormVisible(false);
      refreshAll();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Save Failed',
        message: e.response?.data?.message || 'Could not save visited place.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFavorite = async (place) => {
    await toggleFavoritePlace(place._id);
    refreshAll();
  };

  const handleDelete = (place) => {
    setAlertState({
      visible: true,
      type: 'danger',
      title: 'Delete Place',
      message: `Remove "${place.name}" from your visited places?`,
      cancelText: 'Cancel',
      confirmText: 'Delete',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        await deleteVisitedPlace(place._id);
        refreshAll();
      },
    });
  };

  const stats = summary.data || {
    totalPlaces: 0,
    favoritesCount: 0,
    totalSpent: 0,
    avgRating: 0,
    countriesCount: 0,
  };

  const listHeader = (
    <View>
      <LinearGradient
        colors={isDark ? ['#2F1F18', '#171C30'] : ['#FFF7ED', '#FFFFFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.heroCard,
          { borderColor: isDark ? 'rgba(242, 107, 58, 0.28)' : 'rgba(232, 90, 42, 0.2)' },
        ]}
      >
        <View style={styles.heroTop}>
          <View style={styles.heroTitleRow}>
            <View style={[styles.heroIconPill, { backgroundColor: `${palette.accentOrange}1E` }]}>
              <Ionicons name="location-outline" size={16} color={palette.accentOrange} />
            </View>
            <View>
              <AppText variant="caption" style={[styles.heroLabel, { color: palette.textMuted }]}>
                VISITED PLACES
              </AppText>
              <AppText style={[styles.heroTotal, { color: palette.text }]}>
                {stats.totalPlaces} {stats.totalPlaces === 1 ? 'Place' : 'Places'}
              </AppText>
            </View>
          </View>

          <View style={[styles.spendPill, { backgroundColor: `${palette.primary}1C` }]}>
            <Ionicons name="wallet-outline" size={12} color={palette.primary} />
            <AppText variant="caption" style={{ color: palette.primary, fontWeight: '800', fontSize: 11 }}>
              {formatCurrencyExact(stats.totalSpent)}
            </AppText>
          </View>
        </View>

        <View
          style={[
            styles.heroDivider,
            { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' },
          ]}
        />

        <View style={styles.heroStatsRow}>
          <View style={styles.heroStatCell}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>COUNTRIES</AppText>
            <AppText style={[styles.heroStatNum, { color: palette.accentTeal }]}>{stats.countriesCount}</AppText>
          </View>
          <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
          <View style={styles.heroStatCell}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>FAVORITES</AppText>
            <AppText style={[styles.heroStatNum, { color: palette.danger }]}>{stats.favoritesCount}</AppText>
          </View>
          <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
          <View style={styles.heroStatCell}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>AVG RATING</AppText>
            <AppText style={[styles.heroStatNum, { color: palette.primary }]}>★ {stats.avgRating || 0}</AppText>
          </View>
        </View>
      </LinearGradient>

      <Input
        value={search}
        onChangeText={setSearch}
        placeholder="Search places, cities, notes..."
        leftIcon="search-outline"
        rightIcon={search ? 'close-circle' : undefined}
        onRightPress={() => setSearch('')}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
        {filterCats.map((cat) => {
          const active = filterKey === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => setFilterKey(cat)}
              style={[
                styles.filterChip,
                { backgroundColor: active ? palette.surfaceAlt : palette.surface, borderColor: active ? palette.primary : palette.border },
              ]}
            >
              <AppText variant="caption" style={{ color: active ? palette.primary : palette.textMuted, fontWeight: active ? '700' : '500' }}>
                {cat}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <ScreenContainer>
      <Header
        title="Visited Places"
        onLeft={() => navigation.goBack()}
        rightIcon="add-circle-outline"
        onRight={openCreate}
      />

      <View style={{ paddingHorizontal: 16 }}>
        {listHeader}
      </View>

      <FlatList
        ref={listRef}
        data={places.data || []}
        keyExtractor={(item) => item._id}
        refreshing={places.loading}
        onRefresh={refreshAll}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          places.loading ? (
            <Loader text="Loading visited places..." />
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="location-outline" size={42} color={colors.textMuted} />
              <AppText style={styles.emptyTitle}>No visited places yet</AppText>
              <AppText variant="caption">Log your trips, favorite spots, and travel spend</AppText>
            </View>
          )
        }
        renderItem={({ item, index }) => (
          <FadeSlideIn delay={Math.min(index, 8) * 40}>
            <PlaceCard
              place={item}
              onToggleFavorite={handleToggleFavorite}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          </FadeSlideIn>
        )}
      />

      <PlaceFormModal
        visible={formVisible}
        place={editingPlace}
        onClose={() => setFormVisible(false)}
        onSubmit={handleSave}
        saving={saving}
      />

      <AlertDialog {...alertState} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  heroCard: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  heroTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  heroIconPill: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  heroTotal: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 1,
  },
  spendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  heroDivider: {
    height: 1,
    marginVertical: 10,
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroStatCell: {
    flex: 1,
    alignItems: 'center',
  },
  heroSep: {
    width: 1,
    height: 24,
  },
  heroStatNum: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 1,
  },
  filterScroll: {
    marginBottom: 14,
  },
  filterChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.textMuted,
  },
  filterTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
});
