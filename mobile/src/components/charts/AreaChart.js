import React, { useMemo } from 'react';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors } from '../../theme';

// Smooth gold area chart. data = [{label, value}]
export default React.memo(function AreaChart({ data = [], width = 320, height = 180, color = colors.primary }) {
  const { line, area } = useMemo(() => {
    if (data.length < 2) return { line: '', area: '' };
    const max = Math.max(...data.map((d) => d.value)) || 1;
    const stepX = width / (data.length - 1);
    const pts = data.map((d, i) => [i * stepX, height - (d.value / max) * (height - 20) - 10]);
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2;
      d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
    }
    return { line: d, area: `${d} L ${width} ${height} L 0 ${height} Z` };
  }, [data, width, height]);

  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity="0.9" />
          <Stop offset="1" stopColor={color} stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Path d={area} fill="url(#g)" />
      <Path d={line} stroke={color} strokeWidth={2} fill="none" />
    </Svg>
  );
});
