import React, { memo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { rdService } from '@/modules/aeps/native/RdService';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { ProgressStepper } from '@/modules/dmt/components/ProgressStepper';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { dmtService } from '@/modules/dmt/services/dmt.service';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import { DMT_STEPS, stepIndex } from '@/modules/dmt/types';

type Props = NativeStackScreenProps<DmtStackParamList, 'DmtBioCapture'>;

const DmtBioCaptureScreenComponent = ({ navigation, route }: Props) => {
  const { deviceType, packageName } = route.params;
  const remitter = useDmtStore(state => state.remitter);
  const referenceKey = useDmtStore(state => state.referenceKey);
  const pidOptionsXml = useDmtStore(state => state.pidOptionsXml);
  const setRemitter = useDmtStore(state => state.setRemitter);
  const setBeneficiaries = useDmtStore(state => state.setBeneficiaries);
  const setPidOptionsXml = useDmtStore(state => state.setPidOptionsXml);
  const setWorkflowStep = useDmtStore(state => state.setWorkflowStep);
  const showToast = useDmtStore(state => state.showToast);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState('Ready to capture');

  const goBeneficiaries = async (mobile: string) => {
    setWorkflowStep('beneficiary');
    const list = await dmtService.listBeneficiaries(mobile);
    setBeneficiaries(list);
    if (!list.length) {
      navigation.replace('AddBeneficiary');
      return;
    }
    navigation.replace('BeneficiaryList');
  };

  const onCapture = async () => {
    if (!remitter?.mobile) {
      setError('Remitter mobile missing');
      return;
    }
    if (!referenceKey) {
      setError('referenceKey missing from backend. Search remitter again.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      setPhase('Fetching PidOptions from backend…');
      let pidXml = pidOptionsXml;
      if (!pidXml || !pidXml.includes('PidOptions')) {
        pidXml = await dmtService.getPidOptionsXml(remitter.mobile);
        setPidOptionsXml(pidXml);
      }
      // Pass XML to RD exactly as backend returned — never edit WADH
      if (!pidXml.includes('PidOptions')) {
        throw new Error('Invalid PidOptions XML from backend');
      }

      setPhase('Place finger on scanner…');
      const capture = await rdService.captureFingerprint(packageName, pidXml);

      if (!capture.success || !capture.pidData) {
        throw new Error(
          capture.errInfo ||
            `Fingerprint capture failed${capture.errCode ? ` (${capture.errCode})` : ''}`,
        );
      }

      setPhase('Submitting eKYC…');
      await dmtService.submitEkyc({
        mobile: remitter.mobile,
        referenceKey,
        pidDataXml: capture.pidData,
      });

      setPhase('Refreshing remitter…');
      const refreshed = await dmtService.refreshRemitter(remitter.mobile);
      setRemitter({
        ...refreshed,
        referenceKey: refreshed.referenceKey || referenceKey,
      });

      showToast('eKYC successful');
      await goBeneficiaries(remitter.mobile);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'eKYC authentication failed';
      setError(message);
      showToast(message);
      setPhase('Ready to retry');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DmtScreen
      title="Biometric eKYC"
      subtitle={deviceType.toUpperCase()}
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title={loading ? 'Please wait…' : 'Capture Fingerprint'}
          loading={loading}
          onPress={onCapture}
        />
      }>
      <ProgressStepper
        steps={[...DMT_STEPS]}
        currentStep={stepIndex('biometric')}
      />
      <DmtCard style={styles.card}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons
            name="fingerprint"
            size={48}
            color={Colors.primary}
          />
        </View>
        <Text style={styles.heading}>{phase}</Text>
        <Text style={styles.copy}>
          PidOptions come from the backend and are passed to RD Service without
          modification. Keep finger steady until the scanner light turns off.
        </Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </DmtCard>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
  },
  iconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  heading: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
    textAlign: 'center',
  },
  copy: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    textAlign: 'center',
    lineHeight: 22,
  },
  error: {
    marginTop: Spacing.lg,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.danger,
    textAlign: 'center',
  },
});

export const DmtBioCaptureScreen = memo(DmtBioCaptureScreenComponent);
