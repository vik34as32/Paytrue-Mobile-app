import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';

type Props = NativeStackScreenProps<AepsStackParamList, 'UpiAtmGuide'>;

const STEPS = [
  'Visit any UPI-enabled ATM near you',
  'On the ATM screen, select “UPI Cash Withdrawal”',
  'Scan the QR code generated in this app',
  'Enter your UPI PIN on the ATM when prompted',
  'Collect cash and wait for confirmation here',
];

const UpiAtmGuideScreenComponent = ({ navigation }: Props) => (
  <DmtScreen
    title="How it works"
    subtitle="UPI ATM cash withdrawal"
    onBack={() => navigation.goBack()}
    footer={
      <GradientButton title="Got it" onPress={() => navigation.goBack()} />
    }>
    <Animated.View entering={FadeInUp.duration(400)}>
      <LinearGradient
        colors={['#EFF6FF', '#DBEAFE']}
        style={styles.hero}>
        <View style={styles.visual}>
          <View style={styles.atmPane}>
            <MaterialCommunityIcons
              name="qrcode"
              size={40}
              color={Colors.heading}
            />
          </View>
          <MaterialCommunityIcons
            name="cellphone-wireless"
            size={48}
            color={Colors.primary}
          />
        </View>
        <Text style={styles.heroTitle}>Scan QR at the ATM</Text>
        <Text style={styles.heroCopy}>
          Follow these steps at the physical ATM to complete cardless cash
          withdrawal.
        </Text>
      </LinearGradient>

      <DmtCard>
        <Text style={styles.sectionTitle}>Important instructions</Text>
        {STEPS.map((step, index) => (
          <View key={step} style={styles.stepRow}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepNum}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </DmtCard>
    </Animated.View>
  </DmtScreen>
);

const styles = StyleSheet.create({
  hero: {
    borderRadius: Radius.card,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.softBlueDeep,
    ...Shadow.soft,
  },
  visual: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  atmPane: {
    width: 88,
    height: 110,
    borderRadius: 16,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  heroTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    textAlign: 'center',
  },
  heroCopy: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    textAlign: 'center',
    lineHeight: 20,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
    marginBottom: Spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  stepBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNum: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  stepText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    lineHeight: 22,
  },
});

export const UpiAtmGuideScreen = memo(UpiAtmGuideScreenComponent);
