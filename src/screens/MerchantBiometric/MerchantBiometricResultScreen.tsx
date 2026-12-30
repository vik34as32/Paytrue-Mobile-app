import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { SummaryRow } from '@/modules/dmt/components/SummaryRow';
import type { RootStackParamList } from '@/navigation/types';
import { useAppSelector } from '@/redux/hooks';

type Props = NativeStackScreenProps<RootStackParamList, 'MerchantBiometricResult'>;

const MerchantBiometricResultScreenComponent = ({ navigation }: Props) => {
  const status = useAppSelector(state => state.biometricKyc.status);
  const gate = status?.gate ?? 'unknown';
  const approved = gate === 'approved';
  const pendingApproval = gate === 'approval_pending';

  return (
    <DmtScreen
      title="Biometric Result"
      onBack={() => navigation.popToTop()}
      footer={
        <GradientButton
          title="Back to Home"
          onPress={() => navigation.popToTop()}
        />
      }>
      <DmtCard style={styles.card}>
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: approved
                ? Colors.secureBg
                : pendingApproval
                  ? '#FEF3C7'
                  : Colors.softBlue,
            },
          ]}>
          <MaterialCommunityIcons
            name={
              approved
                ? 'check-decagram'
                : pendingApproval
                  ? 'clock-outline'
                  : 'fingerprint'
            }
            size={40}
            color={
              approved
                ? Colors.success
                : pendingApproval
                  ? '#D97706'
                  : Colors.primary
            }
          />
        </View>
        <Text style={styles.title}>
          {approved
            ? 'Biometric Approved'
            : pendingApproval
              ? 'Approval Pending'
              : 'Biometric Submitted'}
        </Text>
        <Text style={styles.copy}>
          {approved
            ? 'AEPS and DMT services are unlocked for this outlet.'
            : pendingApproval
              ? 'Your biometric is under review. Services remain locked until approval.'
              : 'Please wait for status update. Use Refresh Status on Home.'}
        </Text>
        <SummaryRow label="Status" value={status?.status || '—'} emphasize />
        <SummaryRow label="Action" value={status?.action || '—'} />
        <SummaryRow label="Outlet ID" value={status?.outletId || '—'} />
        <SummaryRow label="Bank" value={status?.bankName || '—'} />
      </DmtCard>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  card: { alignItems: 'stretch' },
  iconWrap: {
    alignSelf: 'center',
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    textAlign: 'center',
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.heading,
    marginBottom: Spacing.sm,
  },
  copy: {
    textAlign: 'center',
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    lineHeight: 21,
    marginBottom: Spacing.lg,
  },
});

export const MerchantBiometricResultScreen = memo(
  MerchantBiometricResultScreenComponent,
);
