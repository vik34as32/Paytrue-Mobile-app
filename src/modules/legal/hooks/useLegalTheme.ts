import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/colors';

export const useLegalTheme = () => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  return useMemo(
    () => ({
      isDark,
      background: isDark ? Colors.darkBackground : Colors.homeBackground,
      surface: isDark ? Colors.darkBlue : Colors.white,
      surfaceElevated: isDark ? Colors.darkBlueMid : Colors.white,
      heading: isDark ? Colors.white : Colors.heading,
      body: isDark ? 'rgba(255,255,255,0.72)' : Colors.body,
      border: isDark ? 'rgba(255,255,255,0.08)' : Colors.border,
      muted: isDark ? 'rgba(255,255,255,0.08)' : Colors.softBlue,
      primary: Colors.primary,
      white: Colors.white,
      danger: Colors.danger,
      overlay: isDark ? 'rgba(0,0,0,0.35)' : 'rgba(15,23,42,0.04)',
      searchBg: isDark ? Colors.darkBlueMid : Colors.inputBackground,
      statusBar: (isDark ? 'light-content' : 'dark-content') as
        | 'light-content'
        | 'dark-content',
    }),
    [isDark],
  );
};

export type LegalTheme = ReturnType<typeof useLegalTheme>;
