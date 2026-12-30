import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/colors';

export const useLedgerTheme = () => {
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
      border: isDark ? 'rgba(255,255,255,0.1)' : Colors.border,
      muted: isDark ? 'rgba(255,255,255,0.08)' : Colors.softBlue,
      primary: Colors.primary,
      primarySoft: isDark ? 'rgba(247,95,12,0.18)' : Colors.softBlue,
      white: Colors.white,
      success: Colors.success,
      successDark: Colors.successDark,
      successBg: isDark ? 'rgba(16,185,129,0.16)' : Colors.secureBg,
      danger: Colors.danger,
      dangerBg: isDark ? 'rgba(239,68,68,0.16)' : '#FEF2F2',
      warning: Colors.warning,
      warningBg: isDark ? 'rgba(245,158,11,0.16)' : '#FFFBEB',
      navy: isDark ? Colors.white : Colors.aepsNavy,
      statusBar: (isDark ? 'light-content' : 'dark-content') as
        | 'light-content'
        | 'dark-content',
    }),
    [isDark],
  );
};

export type LedgerTheme = ReturnType<typeof useLedgerTheme>;
