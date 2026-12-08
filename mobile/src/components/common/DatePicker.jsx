import React, { useState, useMemo } from 'react';
import { View, Modal, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppText from './AppText';
import Button from './Button';
import { colors, radius } from '../../theme';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const formatDisplay = (dateObj) => {
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  return `${mm}/${dd}/${dateObj.getFullYear()}`;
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

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(selected.getFullYear());
  const [viewMonth, setViewMonth] = useState(selected.getMonth());

  const openModal = () => {
    setViewYear(selected.getFullYear());
    setViewMonth(selected.getMonth());
    setOpen(true);
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const days = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let d = 1; d <= totalDays; d += 1) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  const today = new Date();
  const pickDay = (day) => {
    const picked = new Date(viewYear, viewMonth, day);
    onChange(picked);
    setOpen(false);
  };

  const pickToday = () => {
    const now = new Date();
    onChange(now);
    setOpen(false);
  };

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? (
        <AppText variant="caption" style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <Pressable onPress={openModal} style={styles.trigger}>
        <AppText style={styles.triggerText}>
          {value ? formatDisplay(selected) : placeholder}
        </AppText>
        <Ionicons name="calendar-outline" size={18} color={colors.textMuted} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.card} onPress={() => {}}>
            <View style={styles.header}>
              <Pressable onPress={prevMonth} style={styles.navBtn}>
                <Ionicons name="chevron-back" size={20} color={colors.text} />
              </Pressable>
              <AppText variant="h2" style={styles.monthTitle}>
                {MONTHS[viewMonth]} {viewYear}
              </AppText>
              <Pressable onPress={nextMonth} style={styles.navBtn}>
                <Ionicons name="chevron-forward" size={20} color={colors.text} />
              </Pressable>
            </View>

            <View style={styles.weekRow}>
              {WEEKDAYS.map((w) => (
                <AppText key={w} variant="caption" style={styles.weekCell}>
                  {w}
                </AppText>
              ))}
            </View>

            <View style={styles.grid}>
              {days.map((day, idx) => {
                if (!day) return <View key={`e-${idx}`} style={styles.dayCell} />;
                const isSelected =
                  day === selected.getDate() &&
                  viewMonth === selected.getMonth() &&
                  viewYear === selected.getFullYear();
                const isToday =
                  day === today.getDate() &&
                  viewMonth === today.getMonth() &&
                  viewYear === today.getFullYear();

                return (
                  <Pressable
                    key={`d-${day}`}
                    onPress={() => pickDay(day)}
                    style={[
                      styles.dayCell,
                      isToday && !isSelected && styles.todayCell,
                      isSelected && styles.selectedCell,
                    ]}
                  >
                    <AppText style={[styles.dayText, isSelected && styles.selectedText]}>
                      {day}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>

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
    backgroundColor: 'rgba(8, 8, 18, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    maxWidth: 360,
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
    marginBottom: 14,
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
  weekRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekCell: {
    width: '14.28%',
    textAlign: 'center',
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  todayCell: {
    borderWidth: 1,
    borderColor: colors.primary,
  },
  selectedCell: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontSize: 13,
    fontWeight: '500',
  },
  selectedText: {
    color: colors.bg,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
});
