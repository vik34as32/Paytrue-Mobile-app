import { Colors } from '@/constants/colors';
import { Layout, Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize, Typography } from '@/constants/typography';
import { paperTheme } from '@/theme/paperTheme';

export const theme = {
  colors: Colors,
  spacing: Spacing,
  radius: Radius,
  layout: Layout,
  shadow: Shadow,
  fontFamily: FontFamily,
  fontSize: FontSize,
  typography: Typography,
  paper: paperTheme,
} as const;

export type AppTheme = typeof theme;

export {
  Colors,
  Spacing,
  Radius,
  Layout,
  Shadow,
  FontFamily,
  FontSize,
  Typography,
  paperTheme,
};
