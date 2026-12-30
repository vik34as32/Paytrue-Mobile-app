import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface StatusCardProps {
  icon: string;
  title: string;
  subtitle: string;
  tone?: 'info' | 'warning' | 'danger' | 'success';
  footer?: string;
}

const tonePalette = {
  info: { bg: '#EEF4FF', border: '#BFDBFE', icon: Colors.dmtPrimary, title: Colors.heading },
  warning: { bg: '#FFFBEB', border: '#FDE68A', icon: '#D97706', title: '#92400E' },
  danger: { bg: '#FEF2F2', border: '#FECACA', icon: Colors.danger, title: '#991B1B' },
  success: { bg: Colors.secureBg, border: '#A7F3D0', icon: Colors.success, title: Colors.successDark },
};

const StatusCardComponent = ({
  icon,
  title,
  subtitle,
  tone = 'info',
  footer,
}: StatusCardProps) => {
  const palette = tonePalette[tone];
  return (
    <View style={[styles.card, { backgroundColor: palette.bg, borderColor: palette.border }]}>
      <View style={[styles.iconWrap, { backgroundColor: palette.icon }]}>
        <MaterialCommunityIcons name={icon as 'fingerprint'} size={28} color={Colors.white} />
      </View>
      <Text style={[styles.title, { color: palette.title }]}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {footer ? <Text style={styles.footer}>{footer}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    borderWidth: 1,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadow.soft,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    textAlign: 'center',
    lineHeight: 22,
  },
  footer: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
    textAlign: 'center',
  },
});

export const StatusCard = memo(StatusCardComponent);
