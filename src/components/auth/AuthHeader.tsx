import React, { memo, useEffect, type ReactNode } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInRight,
  FadeInUp,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Svg, { Circle, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Layout, Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

const logoSource = require('../../assets/images/paytrue-logo-mark.png');
const defaultIllustration = require('../../assets/images/login-illustration.png');

const IndiaFlag = memo(() => (
  <Svg width={18} height={12} viewBox="0 0 22 15">
    <Rect x={0} y={0} width={22} height={5} fill="#FF9933" />
    <Rect x={0} y={5} width={22} height={5} fill="#FFFFFF" />
    <Rect x={0} y={10} width={22} height={5} fill="#138808" />
    <Circle cx={11} cy={7.5} r={2.1} fill="none" stroke="#000080" strokeWidth={0.8} />
    <Circle cx={11} cy={7.5} r={0.55} fill="#000080" />
  </Svg>
));

const FEATURES = [
  { icon: 'shield-checkmark', label: 'Secure\nTransactions' },
  { icon: 'flash', label: 'Instant\nServices' },
  { icon: 'trending-up', label: 'Business\nGrowth' },
] as const;

const FloatY = ({
  children,
  delay = 0,
  distance = 8,
  duration = 2800,
  style,
}: {
  children: ReactNode;
  delay?: number;
  distance?: number;
  duration?: number;
  style?: object;
}) => {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withDelay(
      delay,
      withRepeat(
        withTiming(-distance, {
          duration,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true,
      ),
    );
  }, [delay, distance, duration, y]);
  const anim = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
  }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
};

const GlowOrb = ({
  size,
  top,
  left,
  delay,
  color,
}: {
  size: number;
  top: number;
  left: number;
  delay: number;
  color: string;
}) => {
  const scale = useSharedValue(0.85);
  const opacity = useSharedValue(0.18);
  useEffect(() => {
    scale.value = withDelay(
      delay,
      withRepeat(withTiming(1.12, { duration: 3400 }), -1, true),
    );
    opacity.value = withDelay(
      delay,
      withRepeat(withTiming(0.38, { duration: 2800 }), -1, true),
    );
  }, [delay, opacity, scale]);
  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top,
          left,
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        anim,
      ]}
    />
  );
};

const LoginPhoneMock = memo(({ compact }: { compact: boolean }) => {
  const width = compact ? 118 : 132;
  const height = compact ? 158 : 178;

  return (
    <LinearGradient
      colors={['#1C4ED8', '#123A8A', '#071530']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.phoneFrame, { width, height, borderRadius: compact ? 22 : 26 }]}>
      <View style={styles.phoneNotch} />
      <View style={styles.phoneBrand}>
        <Image source={logoSource} style={styles.phoneLogo} />
        <Text style={styles.phoneBrandName}>PayTrue</Text>
      </View>
      <Text style={styles.phoneBalanceLabel}>Total Balance</Text>
      <Text style={styles.phoneBalance}>₹ 12,450.00</Text>
      <View style={styles.phoneActions}>
        {[
          { icon: 'plus', label: 'Add Money' },
          { icon: 'swap-horizontal', label: 'Transfer' },
          { icon: 'clock-outline', label: 'History' },
        ].map(item => (
          <View key={item.label} style={styles.phoneAction}>
            <View style={styles.phoneActionIcon}>
              <MaterialCommunityIcons name={item.icon} size={13} color="#1F6BFF" />
            </View>
            <Text style={styles.phoneActionLabel}>{item.label}</Text>
          </View>
        ))}
      </View>
    </LinearGradient>
  );
});

interface AuthHeaderProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  illustration?: ImageSourcePropType;
}

const AuthHeaderComponent = ({
  title,
  subtitle,
  illustration = defaultIllustration,
}: AuthHeaderProps) => {
  const insets = useSafeAreaInsets();
  const { width, height: windowHeight } = useWindowDimensions();
  const compact = width < 380 || windowHeight < 740;
  const marketing = !title;
  const logoPulse = useSharedValue(1);

  useEffect(() => {
    logoPulse.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 900, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [logoPulse]);

  const logoAnim = useAnimatedStyle(() => ({
    transform: [{ scale: logoPulse.value }],
  }));

  if (!marketing) {
    const headerHeight = (compact ? 220 : 240) + insets.top;
    return (
      <LinearGradient
        colors={['#061433', '#0C3488', '#1D4ED8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.simpleWrap, { height: headerHeight, paddingTop: insets.top + Spacing.md }]}>
        <View style={styles.simpleContent}>
          <View style={styles.copy}>
            <View style={styles.brandRow}>
              <Image source={logoSource} style={styles.logo} resizeMode="contain" />
              <View style={styles.brandText}>
                <Text style={styles.brandName}>
                  Pay<Text style={styles.brandNameAccent}>True</Text>
                </Text>
                <Text style={styles.tagline}>Smart Banking. Simplified.</Text>
              </View>
            </View>
            {title}
            {subtitle}
          </View>
          <Image
            source={illustration}
            style={{ width: compact ? 96 : 112, height: compact ? 96 : 112 }}
            resizeMode="contain"
          />
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#05122E', '#0A2F7A', '#1D4ED8']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={[styles.hero, { paddingTop: insets.top + 10 }]}>
      <GlowOrb size={180} top={-40} left={-50} delay={0} color="#60A5FA" />
      <GlowOrb size={120} top={80} left={width - 90} delay={400} color="#38BDF8" />
      <GlowOrb size={90} top={200} left={40} delay={800} color="#818CF8" />

      <Animated.View entering={FadeInDown.duration(520)} style={styles.topRow}>
        <View style={styles.brandRow}>
          <Animated.Image
            source={logoSource}
            style={[styles.logo, logoAnim]}
            resizeMode="contain"
            accessibilityLabel="PayTrue logo"
          />
          <View style={styles.brandText}>
            <Text style={styles.brandName}>
              Pay<Text style={styles.brandNameAccent}>True</Text>
            </Text>
            <Text style={styles.tagline}>Smart Banking. Simplified.</Text>
          </View>
        </View>
        <Pressable style={styles.langChip} accessibilityLabel="Language English">
          <IndiaFlag />
          <Text style={styles.langText}>EN</Text>
          <Icon name="chevron-down" size={12} color="#1E3A8A" />
        </Pressable>
      </Animated.View>

      <View style={styles.heroRow}>
        <View style={styles.copy}>
          <Animated.Text
            entering={FadeInUp.delay(80).duration(480)}
            style={[styles.headline, compact && styles.headlineCompact]}>
            Banking
          </Animated.Text>
          <Animated.Text
            entering={FadeInUp.delay(160).duration(480)}
            style={[styles.headlineAccent, compact && styles.headlineCompact]}>
            Smarter
          </Animated.Text>
          <Animated.Text
            entering={FadeInUp.delay(240).duration(480)}
            style={[styles.headline, compact && styles.headlineCompact]}>
            Together
          </Animated.Text>
          <Animated.Text
            entering={FadeIn.delay(320).duration(500)}
            style={styles.heroSubtitle}>
            Secure payments, seamless banking and complete business solutions.
          </Animated.Text>
          <View style={styles.featureRow}>
            {FEATURES.map((item, index) => (
              <Animated.View
                key={item.label}
                entering={ZoomIn.delay(380 + index * 90).springify()}
                style={styles.featureItem}>
                <View style={styles.featureCircle}>
                  <Icon name={item.icon} size={16} color={Colors.white} />
                </View>
                <Text style={styles.featureLabel}>{item.label}</Text>
              </Animated.View>
            ))}
          </View>
        </View>

        <Animated.View entering={FadeInRight.delay(180).duration(560)} style={styles.phoneCol}>
          <FloatY delay={200} distance={7} style={styles.securePill}>
            <Icon name="checkmark-circle" size={14} color="#22C55E" />
            <Text style={styles.securePillText}>100% Secure</Text>
          </FloatY>
          <FloatY delay={0} distance={10}>
            <LoginPhoneMock compact={compact} />
          </FloatY>
          <FloatY delay={450} distance={9} style={styles.fastPill}>
            <Icon name="flash" size={12} color="#F59E0B" />
            <Text style={styles.fastPillText}>Fast{'\n'}Payments</Text>
          </FloatY>
          <FloatY delay={700} distance={8} style={styles.reportPill}>
            <Icon name="stats-chart" size={14} color="#2563EB" />
            <Text style={styles.reportPillText}>Business{'\n'}Reports</Text>
          </FloatY>
        </Animated.View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  hero: {
    width: '100%',
    paddingHorizontal: Layout.screenPadding,
    paddingBottom: 56,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  brandText: {
    marginLeft: Spacing.sm,
  },
  brandName: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.white,
    lineHeight: 24,
  },
  brandNameAccent: {
    color: '#7DD3FC',
  },
  tagline: {
    marginTop: 1,
    fontFamily: FontFamily.regular,
    fontSize: 10,
    color: 'rgba(226, 236, 255, 0.88)',
  },
  langChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  langText: {
    marginLeft: 6,
    marginRight: 4,
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: '#1E3A8A',
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  copy: {
    flex: 1,
    paddingRight: Spacing.sm,
  },
  headline: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    lineHeight: 32,
    color: Colors.white,
  },
  headlineCompact: {
    fontSize: 24,
    lineHeight: 28,
  },
  headlineAccent: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    lineHeight: 32,
    color: '#7DD3FC',
  },
  heroSubtitle: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.92)',
    maxWidth: 210,
  },
  featureRow: {
    flexDirection: 'row',
  },
  featureItem: {
    alignItems: 'center',
    width: 70,
    marginRight: 8,
  },
  featureCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureLabel: {
    marginTop: 6,
    fontFamily: FontFamily.medium,
    fontSize: 10,
    lineHeight: 13,
    color: Colors.white,
    textAlign: 'center',
  },
  phoneCol: {
    width: 148,
    alignItems: 'flex-end',
    minHeight: 190,
  },
  phoneFrame: {
    paddingHorizontal: 10,
    paddingTop: 12,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#93C5FD',
    ...Shadow.card,
  },
  phoneNotch: {
    alignSelf: 'center',
    width: 42,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.22)',
    marginBottom: 8,
  },
  phoneBrand: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  phoneLogo: {
    width: 18,
    height: 18,
    borderRadius: 9,
    marginRight: 6,
  },
  phoneBrandName: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: Colors.white,
  },
  phoneBalanceLabel: {
    marginTop: 8,
    fontFamily: FontFamily.regular,
    fontSize: 9,
    color: 'rgba(255,255,255,0.75)',
  },
  phoneBalance: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: Colors.white,
  },
  phoneActions: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  phoneAction: {
    alignItems: 'center',
    width: 34,
  },
  phoneActionIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneActionLabel: {
    marginTop: 4,
    fontFamily: FontFamily.medium,
    fontSize: 7,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
  securePill: {
    position: 'absolute',
    top: 12,
    left: -36,
    zIndex: 3,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
    ...Shadow.soft,
  },
  securePillText: {
    marginLeft: 4,
    fontFamily: FontFamily.semiBold,
    fontSize: 9,
    color: '#0F172A',
  },
  fastPill: {
    position: 'absolute',
    top: 52,
    right: -4,
    zIndex: 3,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 6,
    ...Shadow.soft,
  },
  fastPillText: {
    marginLeft: 4,
    fontFamily: FontFamily.semiBold,
    fontSize: 9,
    lineHeight: 12,
    color: '#0F172A',
  },
  reportPill: {
    position: 'absolute',
    bottom: 8,
    left: -20,
    zIndex: 3,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 6,
    ...Shadow.soft,
  },
  reportPillText: {
    marginLeft: 4,
    fontFamily: FontFamily.semiBold,
    fontSize: 9,
    lineHeight: 12,
    color: '#0F172A',
  },
  simpleWrap: {
    width: '100%',
    paddingHorizontal: Layout.screenPadding,
    paddingBottom: Spacing['4xl'],
  },
  simpleContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

export const AuthHeader = memo(AuthHeaderComponent);
