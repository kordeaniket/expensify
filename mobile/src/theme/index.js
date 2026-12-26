import { colors, applyThemeColors } from './colors';

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };
export const typography = {
  h1: { fontSize: 28, fontWeight: '700', color: colors.text },
  h2: { fontSize: 20, fontWeight: '600', color: colors.text },
  body: { fontSize: 14, color: colors.text },
  caption: { fontSize: 12, color: colors.textMuted },
};

export const syncThemeTypography = (mode) => {
  applyThemeColors(mode);
};

export const theme = { colors, spacing, radius, typography };
export { colors, darkColors, lightColors } from './colors';
