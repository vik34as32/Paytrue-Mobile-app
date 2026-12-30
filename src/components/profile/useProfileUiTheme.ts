import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/colors';

/** PayTrue Web Portal–aligned palette (blue hero + soft cards). */
export const useProfileUiTheme = () => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  return useMemo(
    () => ({
      isDark,
      background: isDark ? Colors.darkBackground : '#F4F7FB',
      surface: isDark ? Colors.darkBlue : Colors.white,
      heading: isDark ? Colors.white : Colors.heading,
      body: isDark ? 'rgba(255,255,255,0.72)' : Colors.body,
      border: isDark ? 'rgba(255,255,255,0.1)' : '#E8EEF7',
      muted: isDark ? 'rgba(255,255,255,0.08)' : '#EEF3FB',
      primary: Colors.dmtPrimary,
      primaryDark: Colors.dmtPrimaryDark,
      accent: Colors.primary,
      success: Colors.successDark,
      successBg: isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5',
      warning: Colors.warning,
      warningBg: isDark ? 'rgba(245,158,11,0.18)' : '#FFFBEB',
      danger: Colors.danger,
      white: Colors.white,
      hero: ['#2F6BFF', '#1E4DFF', '#1639C9'] as [string, string, string],
      statusBar: (isDark ? 'light-content' : 'dark-content') as
        | 'light-content'
        | 'dark-content',
    }),
    [isDark],
  );
};

export type ProfileUiTheme = ReturnType<typeof useProfileUiTheme>;
