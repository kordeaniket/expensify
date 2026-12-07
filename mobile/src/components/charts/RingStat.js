import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import AppText from '../common/AppText';
import { colors } from '../../theme';

// Circular % ring (13% / 61% / 26%)
export default React.memo(function RingStat({ percent = 0, color = colors.primary, size = 76, stroke = 8 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.border} strokeWidth={stroke} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={`${(percent / 100) * c} ${c}`} strokeLinecap="round"
          rotation="-90" origin={`${size / 2}, ${size / 2}`} />
      </Svg>
      <AppText variant="caption" style={{ color: colors.text }}>{percent}%</AppText>
    </View>
  );
});
