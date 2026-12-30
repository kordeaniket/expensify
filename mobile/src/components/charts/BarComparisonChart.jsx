import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import AppText from '../common/AppText';
import { colors } from '../../theme';

export default React.memo(function BarComparisonChart({ data = [], width = 310, height = 140 }) {
  if (!data.length) {
    return (
      <View style={styles.empty}>
        <AppText variant="caption">Add income or expenses to see monthly comparison</AppText>
      </View>
    );
  }

  const maxVal = Math.max(
    ...data.reduce((acc, d) => {
      acc.push(Number(d?.income) || 0, Number(d?.expense) || 0);
      return acc;
    }, []),
    1
  );
  const chartH = height - 26;
  const groupW = width / data.length;
  const barW = Math.min(14, (groupW - 12) / 2);

  return (
    <View>
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.success }]} />
          <AppText variant="caption">Income</AppText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.danger }]} />
          <AppText variant="caption">Expense</AppText>
        </View>
      </View>

      <Svg width={width} height={height}>
        {data.map((d, idx) => {
          const x0 = idx * groupW + (groupW - barW * 2 - 4) / 2;
          const incH = Math.max(3, ((d.income || 0) / maxVal) * (chartH - 8));
          const expH = Math.max(3, ((d.expense || 0) / maxVal) * (chartH - 8));
          const label = d.month ? d.month.slice(5) : '';

          return (
            <React.Fragment key={d.month || idx}>
              <Rect
                x={x0}
                y={chartH - incH}
                width={barW}
                height={incH}
                rx={4}
                fill={colors.success}
              />
              <Rect
                x={x0 + barW + 4}
                y={chartH - expH}
                width={barW}
                height={expH}
                rx={4}
                fill={colors.danger}
              />
              <SvgText
                x={x0 + barW + 2}
                y={height - 6}
                fontSize="10"
                fill={colors.textMuted}
                textAnchor="middle"
              >
                {label}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({
  empty: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  legendRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
