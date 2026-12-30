import React, { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { VirtualCardData } from '@/modules/profile/types';
import { formatCardNumber } from '@/modules/profile/utils/profileDetails';
import { formatWallet } from '@/utils/profile';

interface VirtualCardProps {
  data: VirtualCardData;
}

const MastercardMark = () => (
  <View style={styles.mcMark} accessibilityLabel="Mastercard">
    <View style={styles.mcCircles}>
      <View style={styles.mcLeft} />
      <View style={styles.mcRight} />
    </View>
    <Text style={styles.mcText}>mastercard</Text>
  </View>
);

const VirtualCardComponent = ({ data }: VirtualCardProps) => {
  const shineX = useSharedValue(-120);

  useEffect(() => {
    shineX.value = withRepeat(
      withTiming(360, { duration: 2800, easing: Easing.inOut(Easing.quad) }),
      -1,
      false,
    );
  }, [shineX]);

  const shineStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shineX.value }, { rotate: '18deg' }],
  }));

  return (
    <View style={[styles.wrap, Shadow.card]}>
      <LinearGradient
        colors={['#0B3D91', '#1557C0', '#1E6FE8', '#0A2F6E']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}>
        <View style={styles.orbOne} />
        <View style={styles.orbTwo} />
        <Animated.View style={[styles.shine, shineStyle]} />

        <View style={styles.topRow}>
          <View>
            <Text style={styles.brand}>PAYTRUE</Text>
            <Text style={styles.brandSub}>VIRTUAL CARD</Text>
          </View>
          <MaterialCommunityIcons
            name="contactless-payment"
            size={28}
            color="rgba(255,255,255,0.92)"
          />
        </View>

        <View style={styles.chipRow}>
          <LinearGradient
            colors={['#F6E7A8', '#D4AF37', '#C9A227']}
            style={styles.chip}>
            <View style={styles.chipLine} />
            <View style={[styles.chipLine, styles.chipLineMid]} />
            <View style={styles.chipLine} />
          </LinearGradient>
          <View style={styles.wifiDots}>
            <MaterialCommunityIcons
              name="wifi"
              size={22}
              color="rgba(255,255,255,0.75)"
            />
          </View>
        </View>

        <Text style={styles.number}>{formatCardNumber(data.cardNumber)}</Text>

        <View style={styles.metaRow}>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>CARD HOLDER</Text>
            <Text style={styles.metaValue} numberOfLines={1}>
              {data.cardHolderName || data.retailerName}
            </Text>
          </View>
          <View style={styles.metaBlockEnd}>
            <Text style={styles.metaLabel}>EXPIRES</Text>
            <Text style={styles.metaValue}>{data.expiry || '—'}</Text>
          </View>
        </View>

        {/* Bottom: retailer + wallet on one row; Mastercard below wallet (no overlap) */}
        <View style={styles.footer}>
          <View style={styles.footerTop}>
            <View style={styles.retailerBlock}>
              <Text style={styles.metaLabel}>RETAILER ID</Text>
              <Text style={styles.metaValue} numberOfLines={1}>
                {data.retailerId || '—'}
              </Text>
            </View>

            <View style={styles.walletBlock}>
              <Text style={styles.metaLabel}>WALLET</Text>
              <Text
                style={styles.balance}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}>
                {formatWallet(data.walletBalance)}
              </Text>
            </View>
          </View>

          <View style={styles.footerBrand}>
            <View style={styles.footerBrandSpacer} />
            <MastercardMark />
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    borderRadius: Radius['3xl'],
  },
  card: {
    borderRadius: Radius['3xl'],
    padding: Spacing.xl,
    minHeight: 232,
    overflow: 'hidden',
  },
  orbOne: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -40,
    right: -20,
  },
  orbTwo: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(14,165,233,0.18)',
    bottom: -30,
    left: -20,
  },
  shine: {
    position: 'absolute',
    top: -40,
    width: 70,
    height: 320,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  brand: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.white,
    letterSpacing: 1.2,
  },
  brandSub: {
    marginTop: 2,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1.4,
  },
  chipRow: {
    marginTop: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  chip: {
    width: 46,
    height: 34,
    borderRadius: 6,
    padding: 4,
    justifyContent: 'space-between',
  },
  chipLine: {
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  chipLineMid: {
    width: '70%',
  },
  wifiDots: {
    opacity: 0.9,
  },
  number: {
    marginTop: Spacing.lg,
    fontFamily: FontFamily.semiBold,
    fontSize: 22,
    letterSpacing: 2.4,
    color: Colors.white,
  },
  metaRow: {
    marginTop: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  metaBlock: {
    flex: 1,
    minWidth: 0,
  },
  metaBlockEnd: {
    flexShrink: 0,
    alignItems: 'flex-end',
  },
  metaLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    color: 'rgba(255,255,255,0.65)',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  metaValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.white,
    textTransform: 'uppercase',
  },
  footer: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  footerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  retailerBlock: {
    flex: 1,
    minWidth: 0,
    paddingRight: Spacing.sm,
  },
  walletBlock: {
    flexShrink: 1,
    maxWidth: '58%',
    alignItems: 'flex-end',
    minWidth: 0,
  },
  balance: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: '#FDE68A',
    textAlign: 'right',
  },
  footerBrand: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    minHeight: 40,
  },
  footerBrandSpacer: {
    flex: 1,
  },
  mcMark: {
    alignItems: 'center',
    width: 56,
  },
  mcCircles: {
    width: 48,
    height: 30,
    justifyContent: 'center',
  },
  mcLeft: {
    position: 'absolute',
    left: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EB001B',
  },
  mcRight: {
    position: 'absolute',
    left: 18,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F79E1B',
    opacity: 0.95,
  },
  mcText: {
    marginTop: 2,
    fontFamily: FontFamily.medium,
    fontSize: 8,
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 0.4,
  },
});

export const VirtualCard = memo(VirtualCardComponent);
