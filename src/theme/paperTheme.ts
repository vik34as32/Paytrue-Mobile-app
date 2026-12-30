import { MD3LightTheme, type MD3Theme } from 'react-native-paper';
import { Colors } from '@/constants/colors';
import { FontFamily } from '@/constants/typography';

export const paperTheme: MD3Theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: Colors.primary,
    secondary: Colors.secondary,
    background: Colors.homeBackground,
    surface: Colors.white,
    error: Colors.danger,
    onPrimary: Colors.white,
    onSurface: Colors.heading,
    outline: Colors.border,
  },
  fonts: {
    ...MD3LightTheme.fonts,
    bodyLarge: {
      ...MD3LightTheme.fonts.bodyLarge,
      fontFamily: FontFamily.regular,
    },
    bodyMedium: {
      ...MD3LightTheme.fonts.bodyMedium,
      fontFamily: FontFamily.regular,
    },
    titleMedium: {
      ...MD3LightTheme.fonts.titleMedium,
      fontFamily: FontFamily.semiBold,
    },
    labelLarge: {
      ...MD3LightTheme.fonts.labelLarge,
      fontFamily: FontFamily.medium,
    },
  },
};
