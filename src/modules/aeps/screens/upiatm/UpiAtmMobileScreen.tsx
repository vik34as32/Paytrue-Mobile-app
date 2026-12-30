import React, { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { useUpiAtmStore } from '@/modules/aeps/store/upiAtm.store';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { FormField } from '@/modules/dmt/components/FormField';
import { GradientButton } from '@/modules/dmt/components/GradientButton';

type Props = NativeStackScreenProps<AepsStackParamList, 'UpiAtmMobile'>;

const UpiAtmMobileScreenComponent = ({ navigation }: Props) => {
  const savedMobile = useUpiAtmStore(state => state.mobile);
  const setMobile = useUpiAtmStore(state => state.setMobile);
  const [mobile, setLocalMobile] = useState(savedMobile);
  const [error, setError] = useState<string | undefined>();

  const onContinue = () => {
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError('Enter a valid 10-digit mobile number');
      return;
    }
    setError(undefined);
    setMobile(mobile);
    navigation.navigate('UpiAtmAmount');
  };

  return (
    <DmtScreen
      title="UPI ATM"
      subtitle="Cardless cash withdrawal"
      onBack={() => {
        if (navigation.canGoBack()) {
          navigation.goBack();
          return;
        }
        navigation.getParent()?.goBack();
      }}
      rightAction={
        <Pressable
          onPress={() => navigation.navigate('UpiAtmLedger')}
          hitSlop={8}
          style={styles.ledgerBtn}>
          <MaterialCommunityIcons
            name="history"
            size={18}
            color={Colors.primary}
          />
          <Text style={styles.howLink}>History</Text>
        </Pressable>
      }
      footer={<GradientButton title="Continue" onPress={onContinue} />}>
      <Animated.View entering={FadeInUp.duration(420)}>
        <LinearGradient
          colors={['#EFF6FF', '#DBEAFE']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}>
          <View style={styles.heroIcons}>
            <View style={styles.phoneBubble}>
              <MaterialCommunityIcons
                name="cellphone"
                size={34}
                color={Colors.primary}
              />
            </View>
            <MaterialCommunityIcons
              name="swap-horizontal"
              size={22}
              color={Colors.primary}
            />
            <View style={styles.atmBubble}>
              <MaterialCommunityIcons
                name="atm"
                size={34}
                color={Colors.white}
              />
            </View>
          </View>
          <Text style={styles.heroTitle}>Withdraw cash with UPI QR</Text>
          <Text style={styles.heroCopy}>
            Generate a secure QR and withdraw from any UPI-enabled ATM — no card
            needed.
          </Text>
          <Pressable
            onPress={() => navigation.navigate('UpiAtmGuide')}
            style={styles.guideChip}>
            <MaterialCommunityIcons
              name="help-circle-outline"
              size={16}
              color={Colors.primary}
            />
            <Text style={styles.guideChipText}>How QR withdrawal works</Text>
          </Pressable>
        </LinearGradient>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).duration(400)}>
        <DmtCard style={styles.card}>
          <FormField
            label="Enter Mobile Number"
            placeholder="10-digit mobile number"
            keyboardType="number-pad"
            maxLength={10}
            value={mobile}
            onChangeText={text => {
              setLocalMobile(text.replace(/\D/g, ''));
              if (error) {
                setError(undefined);
              }
            }}
            error={error}
            rightSlot={
              <MaterialCommunityIcons
                name="phone-outline"
                size={20}
                color={Colors.tabInactive}
              />
            }
          />

          <View style={styles.note}>
            <MaterialCommunityIcons
              name="information-outline"
              size={18}
              color={Colors.primary}
            />
            <Text style={styles.noteText}>
              QR will be generated for this number. Complete withdrawal before
              the QR expires on the next screen.
            </Text>
          </View>
        </DmtCard>
      </Animated.View>

      <View style={styles.trustRow}>
        {[
          { icon: 'shield-check', label: 'Instant & Secure' },
          { icon: 'qrcode', label: 'UPI Powered' },
          { icon: 'flash', label: 'Quick & Easy' },
        ].map(item => (
          <View key={item.label} style={styles.trustItem}>
            <MaterialCommunityIcons
              name={item.icon as 'shield-check'}
              size={16}
              color={Colors.primary}
            />
            <Text style={styles.trustLabel}>{item.label}</Text>
          </View>
        ))}
      </View>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  howLink: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  ledgerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  hero: {
    borderRadius: Radius.card,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.softBlueDeep,
    ...Shadow.soft,
  },
  heroIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  phoneBubble: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.soft,
  },
  atmBubble: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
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
  guideChip: {
    marginTop: Spacing.md,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  guideChipText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  card: {
    marginBottom: Spacing.lg,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.softBlue,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.softBlueMid,
  },
  noteText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 20,
  },
  trustRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  trustItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: Spacing.sm,
  },
  trustLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    color: Colors.body,
    textAlign: 'center',
  },
});

export const UpiAtmMobileScreen = memo(UpiAtmMobileScreenComponent);
