export const darkColors = {
  bg: '#0F0F1E',
  bgGradient: ['#4A1520', '#14142B', '#0F0F1E'],
  surface: '#1A1A2E',
  surfaceAlt: '#232344',
  border: '#2A2A45',
  text: '#FFFFFF',
  textMuted: '#9A9AB5',
  primary: '#F2B93B',
  accentOrange: '#F26B3A',
  accentTeal: '#16C5D8',
  accentPurple: '#8B5CF6',
  danger: '#FF5C5C',
  success: '#3DDC97',
  cardGradient: ['#F2B93B', '#C2478A', '#5B2BD1'],
  fabGradient: ['#F59E42', '#F0432E'],
};

export const lightColors = {
  bg: '#F4F6FB',
  bgGradient: ['#FDECEF', '#F4F6FB', '#EEF2F9'],
  surface: '#FFFFFF',
  surfaceAlt: '#EDF1F8',
  border: '#DCE2EE',
  text: '#14182B',
  textMuted: '#5D6682',
  primary: '#D99B06',
  accentOrange: '#E85A2A',
  accentTeal: '#0891B2',
  accentPurple: '#7C3AED',
  danger: '#E11D48',
  success: '#059669',
  cardGradient: ['#F2B93B', '#C2478A', '#5B2BD1'],
  fabGradient: ['#F59E42', '#F0432E'],
};

export const colors = { ...lightColors };

export const applyThemeColors = (mode) => {
  if (Object.isFrozen(colors)) return;
  const palette = mode === 'light' ? lightColors : darkColors;
  Object.assign(colors, palette);
};
