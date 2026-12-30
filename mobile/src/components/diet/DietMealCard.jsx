import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';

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
        styles.row,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          borderLeftColor: done ? palette.success : accent,
          opacity: done ? 0.78 : 1,
        },
      ]}
    >
      {showToggle ? (
        <Pressable onPress={() => onToggle?.(item)} hitSlop={8} style={styles.checkBtn}>
          <Ionicons
            name={done ? 'checkmark-circle' : 'ellipse-outline'}
            size={21}
            color={done ? palette.success : palette.textMuted}
          />
        </Pressable>
      ) : (
        <View style={[styles.iconBox, { backgroundColor: `${accent}1A` }]}>
          <Ionicons name="restaurant-outline" size={15} color={accent} />
        </View>
      )}

      <View style={styles.mid}>
        <AppText
          style={[
            styles.title,
            { color: done ? palette.textMuted : palette.text },
            done && styles.titleDone,
          ]}
          numberOfLines={1}
        >
          {item.title}
        </AppText>
        <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 11 }} numberOfLines={1}>
          {item.mealType}
          {item.time ? ` • ${item.time}` : ''}
          {item.calories > 0 ? ` • ${item.calories} kcal` : ''}
          {item.protein > 0 ? ` • P${item.protein}g` : ''}
          {item.carbs > 0 ? ` C${item.carbs}g` : ''}
          {item.fats > 0 ? ` F${item.fats}g` : ''}
        </AppText>
      </View>

      <View style={styles.actions}>
        <Pressable onPress={() => onEdit?.(item)} hitSlop={6} style={styles.iconBtn}>
          <Ionicons name="create-outline" size={16} color={palette.textMuted} />
        </Pressable>
        <Pressable onPress={() => onDelete?.(item)} hitSlop={6} style={styles.iconBtn}>
          <Ionicons name="trash-outline" size={16} color={palette.danger} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderLeftWidth: 3.5,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 11,
    marginBottom: 7,
    gap: 10,
  },
  checkBtn: {
    padding: 2,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mid: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  titleDone: {
    textDecorationLine: 'line-through',
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    padding: 2,
  },
});
