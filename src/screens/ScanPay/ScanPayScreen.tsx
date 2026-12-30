import React, { memo, useCallback } from 'react';
import { Alert, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { MainTabParamList, RootStackParamList } from '@/navigation/types';
import { useAppSelector } from '@/redux/hooks';

type ScanPayNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'ScanPay'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const ScanPayScreenComponent = () => {
  const navigation = useNavigation<ScanPayNavigation>();
  const insets = useSafeAreaInsets();
  const bio = useAppSelector(state => state.biometricKyc);
  const servicesUnlocked = bio.status?.servicesUnlocked === true;

  const openUpiAtm = useCallback(() => {
    if (!servicesUnlocked) {
      Alert.alert(
        'Biometric Required',
        'Complete outlet biometric KYC to unlock UPI ATM.',
        [
          {
            text: 'Complete Biometric',
            onPress: () => navigation.navigate('MerchantBiometric'),
          },
          { text: 'Cancel', style: 'cancel' },
        ],
      );
      return;
    }
    navigation.navigate('Aeps', {
      provider: 'nsdl',
      initialScreen: 'UpiAtmMobile',
    });
  }, [navigation, servicesUnlocked]);

  return (
    <View style={[styles.root, { paddingTop: insets.top + Spacing.xl }]}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.homeBackground} />
      <Text style={styles.title}>Scan & Pay</Text>
      <Text style={styles.subtitle}>
        Open UPI ATM QR flow for cash withdrawal via customer UPI apps.
      </Text>

      <Pressable style={styles.card} onPress={openUpiAtm}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons
            name="qrcode-scan"
            size={28}
            color={Colors.primary}
          />
        </View>
        <View style={styles.copy}>
          <Text style={styles.cardTitle}>UPI ATM QR</Text>
          <Text style={styles.cardBody}>
            Generate QR and track wallet-ledger entries for UPI ATM
          </Text>
        </View>
        <MaterialCommunityIcons
          name="chevron-right"
          size={22}
          color={Colors.body}
        />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.homeBackground,
    paddingHorizontal: Spacing.lg,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.heading,
  },
  subtitle: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.xl,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    lineHeight: 22,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  copy: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  cardTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  cardBody: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 18,
  },
});

export const ScanPayScreen = memo(ScanPayScreenComponent);
