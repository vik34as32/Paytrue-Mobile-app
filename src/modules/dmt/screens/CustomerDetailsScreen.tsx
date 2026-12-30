import React, { memo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { SummaryRow } from '@/modules/dmt/components/SummaryRow';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { dmtService } from '@/modules/dmt/services/dmt.service';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';

type Props = NativeStackScreenProps<DmtStackParamList, 'CustomerDetails'>;

const CustomerDetailsScreenComponent = ({ navigation }: Props) => {
  const [loading, setLoading] = useState(false);
  const remitter = useDmtStore(state => state.remitter);
  const setBeneficiaries = useDmtStore(state => state.setBeneficiaries);
  const setKycGate = useDmtStore(state => state.setKycGate);
  const setPidOptionsXml = useDmtStore(state => state.setPidOptionsXml);
  const setWorkflowStep = useDmtStore(state => state.setWorkflowStep);
  const showToast = useDmtStore(state => state.showToast);

  const onContinue = async () => {
    if (!remitter?.mobile) {
      showToast('Remitter missing');
      return;
    }
    setLoading(true);
    try {
      setWorkflowStep('kyc');
      const kyc = await dmtService.getKycGate();
      setKycGate(kyc.status, kyc.requiresBio);
      showToast(`KYC status: ${kyc.status}`);

      if (kyc.requiresBio) {
        setWorkflowStep('biometric');
        try {
          const pidXml = await dmtService.getPidOptionsXml(remitter.mobile);
          setPidOptionsXml(pidXml);
        } catch {
          // capture screen can retry pid-options
        }
        navigation.navigate('DmtBioDevice');
        return;
      }

      setWorkflowStep('beneficiary');
      const list = await dmtService.listBeneficiaries(remitter.mobile);
      setBeneficiaries(list);
      navigation.navigate('BeneficiaryList');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Unable to continue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DmtScreen
      title="Customer Details"
      subtitle="Review remitter information"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title="Continue to Biometric / Beneficiaries"
          loading={loading}
          onPress={onContinue}
        />
      }>
      <DmtCard>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(remitter?.name ?? 'C').charAt(0)}
            </Text>
          </View>
          <View>
            <Text style={styles.name}>{remitter?.name ?? '-'}</Text>
            <View style={styles.statusChip}>
              <MaterialCommunityIcons
                name="check-circle"
                size={14}
                color={Colors.success}
              />
              <Text style={styles.statusText}>{remitter?.status || '—'}</Text>
            </View>
          </View>
        </View>
        <SummaryRow label="Mobile" value={remitter?.mobile ?? '-'} />
        <SummaryRow label="Aadhaar" value={remitter?.aadhaarMasked ?? '-'} />
        <SummaryRow label="Customer ID" value={remitter?.customerId ?? '-'} />
        <Text style={styles.hint}>
          Next: complete biometric KYC if required, then linked beneficiary accounts
          will load automatically.
        </Text>
      </DmtCard>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.primary,
  },
  name: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
  },
  statusChip: {
    marginTop: 6,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.secureBg,
    borderRadius: Radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.success,
  },
  hint: {
    marginTop: Spacing.lg,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 20,
  },
});

export const CustomerDetailsScreen = memo(CustomerDetailsScreenComponent);
