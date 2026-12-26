import React, { useState, useMemo, useRef } from 'react';
import { View, Modal, Pressable, FlatList, Dimensions, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AppText from './AppText';
import Button from './Button';
import { useThemeMode } from '../../context/ThemeContext';
import { colors, radius } from '../../theme';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const CARD_WIDTH = Math.min(Dimensions.get('window').width - 40, 360);
const PAGE_WIDTH = CARD_WIDTH - 36;
const CELL_SIZE = Math.floor(PAGE_WIDTH / 7);
const GRID_HEIGHT = CELL_SIZE * 6;
const MONTH_RANGE = 60; // +/- 5 years swipe window
const CENTER_INDEX = MONTH_RANGE;

const formatDisplay = (dateObj) => {
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  return `${mm}/${dd}/${dateObj.getFullYear()}`;
};

const buildMonthCells = (year, month) => {
  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let d = 1; d <= totalDays; d += 1) cells.push(d);
  while (cells.length < 42) cells.push(null); // fixed 6 rows = 42 cells
  return cells;
};

export default function DatePicker({
  label,
  value,
  onChange,
  placeholder = 'MM/DD/YYYY',
  containerStyle,
}) {
  const selected = useMemo(() => {
    if (!value) return new Date();
    const d = value instanceof Date ? value : new Date(value);
    return Number.isNaN(d.getTime()) ? new Date() : d;
  }, [value]);

  const { colors: palette } = useThemeMode();
  const [open, setOpen] = useState(false);
  const [anchorDate, setAnchorDate] = useState(selected);
  const [activeIndex, setActiveIndex] = useState(CENTER_INDEX);
  const listRef = useRef(null);

  const monthPages = useMemo(() => {
    const baseYear = anchorDate.getFullYear();
    const baseMonth = anchorDate.getMonth();
    const pages = [];
    for (let offset = -MONTH_RANGE; offset <= MONTH_RANGE; offset += 1) {
      const dt = new Date(baseYear, baseMonth + offset, 1);
      pages.push({
        key: `${dt.getFullYear()}-${dt.getMonth()}`,
        year: dt.getFullYear(),
        month: dt.getMonth(),
        cells: buildMonthCells(dt.getFullYear(), dt.getMonth()),
      });
    }
    return pages;
  }, [anchorDate]);

  const openModal = () => {
    setAnchorDate(selected);
    setActiveIndex(CENTER_INDEX);
    setOpen(true);
  };

  const scrollToOffsetIndex = (idx) => {
    const clamped = Math.max(0, Math.min(monthPages.length - 1, idx));
    setActiveIndex(clamped);
    listRef.current?.scrollToIndex({ index: clamped, animated: true });
  };

  const today = new Date();
  const activePage = monthPages[activeIndex] || monthPages[CENTER_INDEX];

  const pickDay = (year, month, day) => {
    onChange(new Date(year, month, day));
    setOpen(false);
  };

  const pickToday = () => {
    onChange(new Date());
    setOpen(false);
  };

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? (
        <AppText variant="caption" style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <Pressable
        onPress={openModal}
        style={[styles.trigger, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <AppText style={[styles.triggerText, { color: palette.text }]}>
          {value ? formatDisplay(selected) : placeholder}
        </AppText>
        <Ionicons name="calendar-outline" size={18} color={palette.textMuted} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable
            style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
            onPress={() => {}}
          >
            <View style={styles.header}>
              <Pressable
                onPress={() => scrollToOffsetIndex(activeIndex - 1)}
                style={[styles.navBtn, { backgroundColor: palette.surfaceAlt }]}
              >
                <Ionicons name="chevron-back" size={20} color={palette.text} />
              </Pressable>
              <View style={styles.headerCenter}>
                <AppText variant="h2" style={styles.monthTitle}>
                  {MONTHS[activePage.month]} {activePage.year}
                </AppText>
                <AppText variant="caption" style={styles.swipeHint}>Swipe left or right</AppText>
              </View>
              <Pressable
                onPress={() => scrollToOffsetIndex(activeIndex + 1)}
                style={[styles.navBtn, { backgroundColor: palette.surfaceAlt }]}
              >
                <Ionicons name="chevron-forward" size={20} color={palette.text} />
              </Pressable>
            </View>

            <View style={styles.weekRow}>
              {WEEKDAYS.map((w) => (
                <AppText key={w} variant="caption" style={styles.weekCell}>
                  {w}
                </AppText>
              ))}
            </View>

            <FlatList
              ref={listRef}
              data={monthPages}
              keyExtractor={(item) => item.key}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              initialScrollIndex={CENTER_INDEX}
              initialNumToRender={1}
              maxToRenderPerBatch={2}
              windowSize={3}
              removeClippedSubviews
              getItemLayout={(_, index) => ({
                length: PAGE_WIDTH,
                offset: PAGE_WIDTH * index,
                index,
              })}
              onMomentumScrollEnd={(e) => {
                const idx = Math.round(e.nativeEvent.contentOffset.x / PAGE_WIDTH);
                if (idx >= 0 && idx < monthPages.length) {
                  setActiveIndex(idx);
                }
              }}
              style={{ width: PAGE_WIDTH, height: GRID_HEIGHT }}
              renderItem={({ item: page }) => (
                <View style={[styles.grid, { width: PAGE_WIDTH, height: GRID_HEIGHT }]}>
                  {page.cells.map((day, idx) => {
                    if (!day) {
                      return <View key={`e-${idx}`} style={styles.dayCell} />;
                    }
                    const isSelected =
                      day === selected.getDate() &&
                      page.month === selected.getMonth() &&
                      page.year === selected.getFullYear();
                    const isToday =
                      day === today.getDate() &&
                      page.month === today.getMonth() &&
                      page.year === today.getFullYear();

                    return (
                      <Pressable
                        key={`d-${day}`}
                        onPress={() => pickDay(page.year, page.month, day)}
                        style={styles.dayCell}
                      >
                        {isSelected ? (
                          <LinearGradient colors={colors.fabGradient} style={styles.selectedCircle}>
                            <AppText style={styles.selectedText}>{day}</AppText>
                          </LinearGradient>
                        ) : (
                          <View style={[styles.dayInner, isToday && styles.todayCell]}>
                            <AppText style={[styles.dayText, isToday && { color: colors.primary }]}>
                              {day}
                            </AppText>
                          </View>
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              )}
            />

            <View style={styles.footer}>
              <Button title="Today" variant="ghost" size="sm" onPress={pickToday} />
              <Button title="Cancel" variant="secondary" size="sm" onPress={() => setOpen(false)} />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 12,
  },
  label: {
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: 6,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  triggerText: {
    color: colors.text,
    fontSize: 14,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 8, 18, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerCenter: {
    alignItems: 'center',
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: {
    fontSize: 16,
  },
  swipeHint: {
    fontSize: 10,
    marginTop: 2,
  },
  weekRow: {
    flexDirection: 'row',
    width: PAGE_WIDTH,
    marginBottom: 6,
  },
  weekCell: {
    width: CELL_SIZE,
    textAlign: 'center',
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayInner: {
    width: CELL_SIZE - 6,
    height: CELL_SIZE - 6,
    borderRadius: (CELL_SIZE - 6) / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayCell: {
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  selectedCircle: {
    width: CELL_SIZE - 6,
    height: CELL_SIZE - 6,
    borderRadius: (CELL_SIZE - 6) / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 13,
    fontWeight: '500',
  },
  selectedText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
});
