import React, { useState } from 'react';
import { View, FlatList, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
  const { colors: palette } = useThemeMode();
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
      <View style={styles.statRow}>
        <View style={[styles.statCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <AppText variant="caption" style={[styles.statLabel, { color: palette.textMuted }]}>Places Visited</AppText>
          <AppText style={[styles.statValue, { color: palette.accentOrange }]}>{stats.totalPlaces}</AppText>
          <AppText variant="caption">{stats.countriesCount} countries • ★ {stats.avgRating}</AppText>
        </View>
        <View style={[styles.statCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <AppText variant="caption" style={[styles.statLabel, { color: palette.textMuted }]}>Total Trip Spend</AppText>
          <AppText style={[styles.statValue, { color: palette.primary }]}>
            {formatCurrencyExact(stats.totalSpent)}
          </AppText>
          <AppText variant="caption">{stats.favoritesCount} favorites</AppText>
        </View>
      </View>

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
  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
  },
  statLabel: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    marginVertical: 4,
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
