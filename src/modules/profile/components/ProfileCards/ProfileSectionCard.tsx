import React, { memo, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface ProfileSectionCardProps {
  title: string;
  icon: string;
  accent?: string;
  children: ReactNode;
  right?: ReactNode;
}

const ProfileSectionCardComponent = ({
  title,
  icon,
  accent = Colors.primary,
  children,
  right,
}: ProfileSectionCardProps) => (
  <View style={[styles.card, Shadow.soft]}>
    <View style={styles.header}>
      <View style={[styles.iconWrap, { backgroundColor: `${accent}18` }]}>
        <MaterialCommunityIcons name={icon as 'account'} size={20} color={accent} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {right}
    </View>
    {children}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.04)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  title: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
});

export const ProfileSectionCard = memo(ProfileSectionCardComponent);
