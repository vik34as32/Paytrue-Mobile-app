import React, { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

const securityImage = require('../../assets/images/security-banner.png');

interface BannerCardProps {
  title?: string;
  subtitle?: string;
}

const BannerCardComponent = ({
  title = 'Secure. Fast. Reliable.',
  subtitle = 'All your transactions are protected with bank-grade security.',
}: BannerCardProps) => (
  <LinearGradient
    colors={[Colors.primary, Colors.secondary]}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={styles.card}>
    <View style={styles.copy}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
    <Image source={securityImage} style={styles.image} resizeMode="contain" />
  </LinearGradient>
);

const styles = StyleSheet.create({
  card: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
    borderRadius: Radius.card,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    ...Shadow.soft,
  },
  copy: {
    flex: 1,
    paddingRight: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.white,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.88)',
    lineHeight: 18,
  },
  image: {
    width: 72,
    height: 72,
  },
});

export const BannerCard = memo(BannerCardComponent);
