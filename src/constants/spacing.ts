export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
  '5xl': 40,
  '6xl': 48,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 14,
  xl: 16,
  card: 18,
  '2xl': 20,
  '3xl': 24,
  pill: 999,
} as const;

export const Layout = {
  screenPadding: Spacing['2xl'],
  cardPadding: Spacing['2xl'],
  inputHeight: 52,
  buttonHeight: 56,
  tabHeight: 48,
  socialCardHeight: 78,
  infoCardHeight: 72,
  logoWidth: 56,
  logoHeight: 56,
  illustrationSize: 128,
  iconSm: 16,
  iconMd: 20,
  iconLg: 22,
  iconXl: 24,
} as const;

export const Shadow = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 6,
  },
  soft: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  button: {
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;
