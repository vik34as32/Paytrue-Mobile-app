import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface SupportCardProps {
  icon: string;
  title: string;
  subtitle: string;
  accent?: string;
  onPress: () => void;
}

const SupportCardComponent = ({
  icon,
  title,
  subtitle,
  accent = Colors.primary,
  onPress,
}: SupportCardProps) => (
  <Pressable
    onPress={onPress}
    android_ripple={{ color: 'rgba(247,95,12,0.08)' }}
    style={[styles.card, Shadow.soft]}>
    <View style={[styles.iconWrap, { backgroundColor: `${accent}18` }]}>
      <MaterialCommunityIcons name={icon as 'phone'} size={22} color={accent} />
    </View>
    <View style={styles.copy}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
    <MaterialCommunityIcons
      name="chevron-right"
      size={20}
      color={Colors.tabInactive}
    />
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  copy: { flex: 1 },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
});

export const SupportCard = memo(SupportCardComponent);
