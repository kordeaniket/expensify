import React, { useState, useEffect, useMemo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import AppText from '../common/AppText';
import { useThemeMode } from '../../context/ThemeContext';
import { formatCurrency, formatCurrencyExact } from '../../utils/format';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatMonthShort(ym) {
  if (!ym || typeof ym !== 'string') return '';
  const parts = ym.split('-');
  if (parts.length < 2) return ym;
  const idx = Number(parts[1]) - 1;
  return MONTH_NAMES[idx] || parts[1];
}

function formatMonthFull(ym) {
  if (!ym || typeof ym !== 'string') return '';
  const parts = ym.split('-');
  if (parts.length < 2) return ym;
  const idx = Number(parts[1]) - 1;
  const mName = MONTH_NAMES[idx] || parts[1];
  return `${mName} ${parts[0]}`;
}

export default React.memo(function BarComparisonChart({ data = [], width = 310, height = 155 }) {
  const { isDark, colors: palette } = useThemeMode();

  const defaultIdx = useMemo(() => {
    if (!data.length) return -1;
    for (let i = data.length - 1; i >= 0; i -= 1) {
      if ((Number(data[i]?.income) || 0) > 0 || (Number(data[i]?.expense) || 0) > 0) {
        return i;
      }
    }
    return data.length - 1;
  }, [data]);

  const [selectedIdx, setSelectedIdx] = useState(defaultIdx);

  useEffect(() => {
    setSelectedIdx(defaultIdx);
  }, [defaultIdx]);

  const totals = useMemo(
    () =>
      data.reduce(
        (acc, d) => {
          acc.income += Number(d?.income) || 0;
          acc.expense += Number(d?.expense) || 0;
          return acc;
        },
        { income: 0, expense: 0 }
      ),
    [data]
  );

  if (!data.length) {
    return (
      <View style={styles.empty}>
        <AppText variant="caption" style={{ color: palette.textMuted }}>
          Add income or expenses to see monthly comparison
        </AppText>
      </View>
    );
  }

  const safeIdx = selectedIdx >= 0 && selectedIdx < data.length ? selectedIdx : defaultIdx;
  const active = data[safeIdx] || {};
  const activeInc = Number(active.income) || 0;
  const activeExp = Number(active.expense) || 0;
  const activeNet = activeInc - activeExp;
  const activeRate = activeInc > 0 ? Math.round((activeNet / activeInc) * 100) : 0;

  const maxVal = Math.max(
    ...data.reduce((acc, d) => {
      acc.push(Number(d?.income) || 0, Number(d?.expense) || 0);
      return acc;
    }, []),
    1
  );

  const padLeft = 40;
  const plotW = Math.max(120, width - padLeft);
  const padTop = 10;
  const labelSpace = 24;
  const chartH = height - labelSpace;
  const usableH = chartH - padTop;
  const groupW = plotW / data.length;
  const barW = Math.min(13, Math.max(6, (groupW - 14) / 2));
  const barGap = 3;

  const gridLineColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
  const highlightBg = isDark ? 'rgba(99,102,241,0.16)' : 'rgba(99,102,241,0.08)';
  const netColor = activeNet >= 0 ? palette.success : palette.danger;

  return (
    <View>
      {/* Selected Month Interactive Detail Card */}
      <View
        style={[
          styles.detailBox,
          {
            backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#F8FAFC',
            borderColor: palette.border,
          },
        ]}
      >
        <View style={styles.detailTop}>
          <View style={styles.monthTagRow}>
            <View style={[styles.monthBadge, { backgroundColor: `${palette.primary}1A` }]}>
              <AppText style={[styles.monthBadgeText, { color: palette.primary }]}>
                {formatMonthFull(active.month)}
              </AppText>
            </View>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10.5 }}>
              Tap bar to inspect
            </AppText>
          </View>
          <View style={[styles.ratePill, { backgroundColor: `${netColor}18` }]}>
            <AppText style={{ color: netColor, fontSize: 10.5, fontWeight: '800' }}>
              {activeInc > 0 ? `${activeRate >= 0 ? '+' : ''}${activeRate}% saved` : activeExp > 0 ? 'Deficit' : 'No data'}
            </AppText>
          </View>
        </View>

        <View style={styles.detailStats}>
          <View style={styles.detailCol}>
            <View style={styles.labelWithDot}>
              <View style={[styles.dot, { backgroundColor: palette.success }]} />
              <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10.5 }}>Income</AppText>
            </View>
            <AppText style={[styles.detailVal, { color: palette.success }]} numberOfLines={1}>
              +{formatCurrencyExact(activeInc)}
            </AppText>
          </View>

          <View style={[styles.vSep, { backgroundColor: palette.border }]} />

          <View style={[styles.detailCol, { paddingLeft: 10 }]}>
            <View style={styles.labelWithDot}>
              <View style={[styles.dot, { backgroundColor: palette.danger }]} />
              <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10.5 }}>Expense</AppText>
            </View>
            <AppText style={[styles.detailVal, { color: palette.danger }]} numberOfLines={1}>
              -{formatCurrencyExact(activeExp)}
            </AppText>
          </View>

          <View style={[styles.vSep, { backgroundColor: palette.border }]} />

          <View style={[styles.detailCol, { paddingLeft: 10 }]}>
            <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10.5 }}>Net</AppText>
            <AppText style={[styles.detailVal, { color: netColor }]} numberOfLines={1}>
              {activeNet >= 0 ? '+' : ''}{formatCurrency(activeNet)}
            </AppText>
          </View>
        </View>
      </View>

      {/* Chart + Touchable Month Columns */}
      <View style={{ width, height, position: 'relative' }}>
        <Svg width={width} height={height}>
          {/* Horizontal gridlines + Y-axis labels */}
          {[0, 0.5, 1].map((frac) => {
            const y = padTop + usableH * (1 - frac);
            const val = maxVal * frac;
            return (
              <React.Fragment key={frac}>
                <Line
                  x1={padLeft}
                  y1={y}
                  x2={width}
                  y2={y}
                  stroke={gridLineColor}
                  strokeWidth={1}
                  strokeDasharray={frac === 0 ? undefined : '3,4'}
                />
                <SvgText
                  x={padLeft - 6}
                  y={y + 3}
                  fontSize="9"
                  fill={palette.textMuted}
                  textAnchor="end"
                >
                  {frac === 0 ? '0' : formatCurrency(val).replace('₹', '')}
                </SvgText>
              </React.Fragment>
            );
          })}

          {data.map((d, idx) => {
            const isSelected = idx === safeIdx;
            const groupX = padLeft + idx * groupW;
            const barsTotalW = barW * 2 + barGap;
            const x0 = groupX + (groupW - barsTotalW) / 2;
            const incVal = Number(d?.income) || 0;
            const expVal = Number(d?.expense) || 0;
            const incH = incVal > 0 ? Math.max(4, (incVal / maxVal) * usableH) : 2;
            const expH = expVal > 0 ? Math.max(4, (expVal / maxVal) * usableH) : 2;
            const label = formatMonthShort(d.month);
            const barOpacity = isSelected ? 1 : 0.42;

            return (
              <React.Fragment key={d.month || idx}>
                {isSelected ? (
                  <Rect
                    x={groupX + 2}
                    y={2}
                    width={groupW - 4}
                    height={height - 2}
                    rx={8}
                    fill={highlightBg}
                  />
                ) : null}

                <Rect
                  x={x0}
                  y={chartH - incH}
                  width={barW}
                  height={incH}
                  rx={4}
                  fill={palette.success}
                  opacity={incVal > 0 ? barOpacity : 0.2}
                />
                <Rect
                  x={x0 + barW + barGap}
                  y={chartH - expH}
                  width={barW}
                  height={expH}
                  rx={4}
                  fill={palette.danger}
                  opacity={expVal > 0 ? barOpacity : 0.2}
                />
                <SvgText
                  x={groupX + groupW / 2}
                  y={height - 7}
                  fontSize="10"
                  fontWeight={isSelected ? '800' : '500'}
                  fill={isSelected ? palette.primary : palette.textMuted}
                  textAnchor="middle"
                >
                  {label}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>

        {/* Transparent Pressable overlays per month column */}
        <View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: padLeft,
            right: 0,
            flexDirection: 'row',
          }}
        >
          {data.map((d, idx) => (
            <Pressable
              key={d.month || idx}
              style={{ flex: 1, height }}
              onPress={() => setSelectedIdx(idx)}
              accessibilityLabel={`Show details for ${formatMonthFull(d.month)}`}
            />
          ))}
        </View>
      </View>

      {/* Bottom 6-month Totals Strip */}
      <View style={[styles.totalsBar, { borderTopColor: palette.border }]}>
        <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10.5 }}>
          {data.length}M Total:
        </AppText>
        <View style={styles.totalsRight}>
          <AppText variant="caption" style={{ color: palette.success, fontWeight: '700', fontSize: 11 }}>
            +{formatCurrency(totals.income)}
          </AppText>
          <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10.5 }}>•</AppText>
          <AppText variant="caption" style={{ color: palette.danger, fontWeight: '700', fontSize: 11 }}>
            -{formatCurrency(totals.expense)}
          </AppText>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  empty: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  detailBox: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginBottom: 10,
  },
  detailTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  monthTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  monthBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  monthBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  ratePill: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  detailStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailCol: {
    flex: 1,
  },
  labelWithDot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  detailVal: {
    fontSize: 12.5,
    fontWeight: '800',
    marginTop: 2,
  },
  vSep: {
    width: 1,
    height: 26,
  },
  totalsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 8,
    paddingTop: 8,
  },
  totalsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
