import React, { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

const logoSource = require('../../../assets/logo/paytrue-logo.png');

interface AepsBrandHeaderProps {
  badge?: string;
  rightLabel?: string;
  onBack?: () => void;
  dark?: boolean;
}

const AepsBrandHeaderComponent = ({
  badge = 'AEPS',
  rightLabel,
  onBack,
  dark = true,
}: AepsBrandHeaderProps) => {
  const insets = useSafeAreaInsets();
  const textColor = dark ? Colors.white : Colors.heading;

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.row}>
        <View style={styles.left}>
          {onBack ? (
            <Pressable onPress={onBack} style={styles.backBtn} hitSlop={10}>
              <Icon name="arrow-back" size={20} color={textColor} />
            </Pressable>
          ) : null}
          <Image source={logoSource} style={styles.logo} resizeMode="contain" />
          <Text style={[styles.brand, { color: textColor }]}>PayTrue</Text>
          {badge ? (
            <View style={[styles.badge, !dark && styles.badgeLight]}>
              <Text style={[styles.badgeText, !dark && styles.badgeTextLight]}>
                {badge}
              </Text>
            </View>
          ) : null}
        </View>
        {rightLabel ? (
          <Text style={[styles.rightLabel, { color: dark ? 'rgba(255,255,255,0.8)' : Colors.body }]} numberOfLines={1}>
            {rightLabel}
          </Text>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  logo: {
    width: 30,
    height: 30,
  },
  brand: {
    marginLeft: Spacing.sm,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
  },
  badge: {
    marginLeft: Spacing.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  badgeLight: {
    backgroundColor: Colors.softBlue,
  },
  badgeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    color: Colors.white,
    letterSpacing: 0.4,
  },
  badgeTextLight: {
    color: Colors.primary,
  },
  rightLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    maxWidth: 120,
    textAlign: 'right',
  },
});

export const AepsBrandHeader = memo(AepsBrandHeaderComponent);
