import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { radius } from '../../theme';

export default function DietMealCard({
  item,
  showToggle = true,
  onToggle,
  onEdit,
  onDelete,
}) {
  const { colors: palette } = useThemeMode();
  const accent = item.color || palette.success;
  const done = Boolean(item.completed);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: done ? `${palette.success}66` : palette.border,
          opacity: done ? 0.88 : 1,
        },
      ]}
    >
      <View style={[styles.accentBar, { backgroundColor: done ? palette.success : accent }]} />

      <View style={styles.body}>
        <View style={styles.topRow}>
          {showToggle ? (
            <Pressable onPress={() => onToggle?.(item)} hitSlop={8} style={styles.checkBtn}>
              <Ionicons
                name={done ? 'checkmark-circle' : 'ellipse-outline'}
                size={24}
                color={done ? palette.success : palette.textMuted}
              />
            </Pressable>
          ) : (
            <View style={[styles.slotDot, { backgroundColor: `${accent}20`, borderColor: `${accent}44` }]}>
              <Ionicons name="restaurant-outline" size={16} color={accent} />
            </View>
          )}

          <View style={styles.titleCol}>
            <AppText
              style={[
                styles.title,
                { color: palette.text },
                done && styles.titleDone,
              ]}
              numberOfLines={1}
            >
              {item.title}
            </AppText>

            <View style={styles.metaRow}>
              <View style={[styles.badge, { backgroundColor: `${accent}18` }]}>
                <AppText variant="caption" style={[styles.badgeText, { color: accent }]}>
                  {item.mealType}
                </AppText>
              </View>
              {item.time ? (
                <View style={styles.timeWrap}>
                  <Ionicons name="time-outline" size={11} color={palette.textMuted} />
                  <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }}>
                    {item.time}
                  </AppText>
                </View>
              ) : null}
            </View>
          </View>

          <View style={styles.actions}>
            <Pressable onPress={() => onEdit?.(item)} hitSlop={6} style={styles.actionBtn}>
              <Ionicons name="create-outline" size={17} color={palette.textMuted} />
            </Pressable>
            <Pressable onPress={() => onDelete?.(item)} hitSlop={6} style={styles.actionBtn}>
              <Ionicons name="trash-outline" size={17} color={palette.danger} />
            </Pressable>
          </View>
        </View>

        {item.foodItems ? (
          <AppText variant="caption" style={[styles.foods, { color: palette.textMuted }]} numberOfLines={2}>
            {item.foodItems}
          </AppText>
        ) : null}

        {/* Macro pills */}
        {(item.calories > 0 || item.protein > 0 || item.carbs > 0 || item.fats > 0) ? (
          <View style={styles.macroRow}>
            <View style={[styles.macroChip, { backgroundColor: `${palette.accentOrange}18` }]}>
              <AppText variant="caption" style={[styles.macroText, { color: palette.accentOrange }]}>
                {item.calories || 0} kcal
              </AppText>
            </View>
            <View style={[styles.macroChip, { backgroundColor: `${palette.accentTeal}18` }]}>
              <AppText variant="caption" style={[styles.macroText, { color: palette.accentTeal }]}>
                P {item.protein || 0}g
              </AppText>
            </View>
            <View style={[styles.macroChip, { backgroundColor: `${palette.primary}1A` }]}>
              <AppText variant="caption" style={[styles.macroText, { color: palette.primary }]}>
                C {item.carbs || 0}g
              </AppText>
            </View>
            <View style={[styles.macroChip, { backgroundColor: `${palette.accentPurple}18` }]}>
              <AppText variant="caption" style={[styles.macroText, { color: palette.accentPurple }]}>
                F {item.fats || 0}g
              </AppText>
            </View>
          </View>
        ) : null}

        {item.notes ? (
          <AppText variant="caption" style={[styles.notes, { color: palette.textMuted }]} numberOfLines={2}>
            {item.notes}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 10,
  },
  accentBar: {
    width: 4,
  },
  body: {
    flex: 1,
    padding: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkBtn: {
    padding: 2,
  },
  slotDot: {
    width: 34,
    height: 34,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCol: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  titleDone: {
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 3,
  },
  badge: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  timeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  actions: {
    flexDirection: 'row',
    gap: 4,
  },
  actionBtn: {
    padding: 4,
  },
  foods: {
    marginTop: 7,
    lineHeight: 17,
  },
  macroRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  macroChip: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  macroText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  notes: {
    marginTop: 6,
    fontStyle: 'italic',
  },
});
