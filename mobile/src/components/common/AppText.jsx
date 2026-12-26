import React from 'react';
import { Text } from 'react-native';
import { typography } from '../../theme';
import { useThemeMode } from '../../context/ThemeContext';

// variant: h1 | h2 | body | caption
export default React.memo(function AppText({ variant = 'body', style, ...rest }) {
  const { colors: palette } = useThemeMode();
  const color = variant === 'caption' ? palette.textMuted : palette.text;
  return <Text style={[typography[variant], { color }, style]} {...rest} />;
});
