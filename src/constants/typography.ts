import { TextStyle } from 'react-native';
import { Colors } from './colors';

export const FontFamily = {
  regular: 'Poppins-Regular',
  medium: 'Poppins-Medium',
  semiBold: 'Poppins-SemiBold',
  bold: 'Poppins-Bold',
} as const;

export const FontSize = {
  xs: 11,
  sm: 12,
  md: 13,
  base: 14,
  lg: 15,
  xl: 16,
  '2xl': 18,
  '3xl': 22,
  '4xl': 26,
} as const;

export const LineHeight = {
  tight: 18,
  snug: 20,
  normal: 22,
  relaxed: 24,
  loose: 28,
  title: 32,
} as const;

export const Typography = {
  welcome: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['3xl'],
    lineHeight: LineHeight.title,
    color: Colors.heading,
  } satisfies TextStyle,
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    lineHeight: LineHeight.relaxed,
    color: Colors.body,
  } satisfies TextStyle,
  sectionLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
    lineHeight: LineHeight.snug,
    color: Colors.heading,
  } satisfies TextStyle,
  input: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    lineHeight: LineHeight.normal,
    color: Colors.heading,
  } satisfies TextStyle,
  placeholder: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.tabInactive,
  } satisfies TextStyle,
  button: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    lineHeight: LineHeight.relaxed,
    color: Colors.white,
  } satisfies TextStyle,
  tabActive: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.md,
    lineHeight: LineHeight.snug,
    color: Colors.primary,
  } satisfies TextStyle,
  tabInactive: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
    lineHeight: LineHeight.snug,
    color: Colors.tabInactive,
  } satisfies TextStyle,
  link: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    lineHeight: LineHeight.normal,
    color: Colors.primary,
  } satisfies TextStyle,
  body: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    lineHeight: LineHeight.normal,
    color: Colors.body,
  } satisfies TextStyle,
  caption: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.tight,
    color: Colors.body,
  } satisfies TextStyle,
  cardTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    lineHeight: LineHeight.normal,
    color: Colors.heading,
  } satisfies TextStyle,
  cardSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    lineHeight: LineHeight.tight,
    color: Colors.body,
  } satisfies TextStyle,
  error: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.tight,
    color: Colors.danger,
  } satisfies TextStyle,
  divider: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.tight,
    color: Colors.tabInactive,
  } satisfies TextStyle,
} as const;
