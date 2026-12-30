import React, { memo, useCallback } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { SupportCard } from '@/modules/profile/components/SupportCard';
import { PROFILE_SUPPORT } from '@/modules/profile/constants/support';
import type { ProfileStackParamList } from '@/modules/profile/navigation/types';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Support'>;

const openUrl = async (url: string, fallback: string) => {
  try {
    const can = await Linking.canOpenURL(url);
    if (!can) {
      showToast(fallback, 'info');
      return;
    }
    await Linking.openURL(url);
  } catch {
    showToast(fallback, 'info');
  }
};

const SupportScreenComponent = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();

  const onAbout = useCallback(() => {
    Alert.alert('About PayTrue', PROFILE_SUPPORT.about, [{ text: 'OK' }]);
  }, []);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={Colors.heading}
          />
        </Pressable>
        <Text style={styles.title}>Customer Support</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: Spacing.lg,
          paddingBottom: insets.bottom + Spacing['4xl'],
        }}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.section}>Get help</Text>
        <SupportCard
          icon="phone"
          title="Call Support"
          subtitle={PROFILE_SUPPORT.phoneDisplay}
          accent="#059669"
          onPress={() =>
            openUrl(`tel:${PROFILE_SUPPORT.phone}`, 'Call support unavailable')
          }
        />
        <SupportCard
          icon="whatsapp"
          title="WhatsApp Support"
          subtitle="Chat with PayTrue desk"
          accent="#16A34A"
          onPress={() =>
            openUrl(
              `https://wa.me/${PROFILE_SUPPORT.whatsapp}`,
              'WhatsApp unavailable',
            )
          }
        />
        <SupportCard
          icon="email-outline"
          title="Email Support"
          subtitle={PROFILE_SUPPORT.email}
          accent="#2563EB"
          onPress={() =>
            openUrl(
              `mailto:${PROFILE_SUPPORT.email}`,
              `Email ${PROFILE_SUPPORT.email}`,
            )
          }
        />

        <Text style={styles.section}>Resources</Text>
        <SupportCard
          icon="help-circle-outline"
          title="FAQ"
          subtitle="Common retailer questions"
          onPress={() => openUrl(PROFILE_SUPPORT.faq, 'FAQ coming soon')}
        />
        <SupportCard
          icon="scale-balance"
          title="Legal & Policies"
          subtitle="Privacy, refunds and terms"
          accent="#2563EB"
          onPress={() => navigation.navigate('LegalPolicies')}
        />
        <SupportCard
          icon="shield-lock-outline"
          title="Privacy Policy"
          subtitle="How we protect your data"
          accent="#7C3AED"
          onPress={() => navigation.navigate('PrivacyPolicy')}
        />
        <SupportCard
          icon="file-document-outline"
          title="Terms & Conditions"
          subtitle="Retailer agreement"
          accent="#0EA5E9"
          onPress={() => navigation.navigate('TermsConditions')}
        />
        <SupportCard
          icon="information-outline"
          title="About PayTrue"
          subtitle="Our mission for Bharat retailers"
          accent="#EA580C"
          onPress={onAbout}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.homeBackground },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
  },
  spacer: { width: 24 },
  section: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.body,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
});

export const SupportScreen = memo(SupportScreenComponent);
