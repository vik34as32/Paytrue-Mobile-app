import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { BalanceResultModal } from '@/modules/aeps/components/BalanceResultModal';
import { useAepsBanks } from '@/modules/aeps/hooks/useAepsQueries';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { biometricService } from '@/modules/aeps/services/biometric.service';
import {
  isBalanceEnquiryInFlight,
  startBalanceEnquiryCapture,
} from '@/modules/aeps/services/runBalanceEnquiryCapture';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import { isSuccessAepsStatus } from '@/modules/aeps/utils/aepsHelpers';
import { aepsLocalCache } from '@/modules/aeps/utils/aepsLocalCache';
import { resolveMerchantReferenceKey } from '@/modules/aeps/utils/resolveMerchantReferenceKey';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { FormField } from '@/modules/dmt/components/FormField';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { useAppSelector } from '@/redux/hooks';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<AepsStackParamList, 'BalanceEnquiry'>;

const phaseLabel = (
  phase: 'idle' | 'connecting' | 'capturing' | 'checking',
): string => {
  switch (phase) {
    case 'connecting':
      return 'Connecting to fingerprint device...';
    case 'capturing':
      return 'Capturing fingerprint...';
    case 'checking':
      return 'Checking balance...';
    default:
      return 'Capture Fingerprint';
  }
};

const BalanceEnquiryScreenComponent = ({ navigation }: Props) => {
  const banks = useAepsStore(state => state.banks);
  const selectedBankId = useAepsStore(state => state.selectedBankId);
  const selectedBankIin = useAepsStore(state => state.selectedBankIin);
  const selectedDevice = useAepsStore(state => state.selectedDevice);
  const merchantReferenceKey = useAepsStore(state => state.merchantReferenceKey);
  const aadhaar = useAepsStore(state => state.aadhaarNumber);
  const mobile = useAepsStore(state => state.customerMobile);
  const lastPidData = useAepsStore(state => state.lastPidData);
  const result = useAepsStore(state => state.lastTxnResult);
  const phase = useAepsStore(state => state.balanceEnquiryPhase);
  const error = useAepsStore(state => state.balanceEnquiryError);
  const setAadhaarNumber = useAepsStore(state => state.setAadhaarNumber);
  const setCustomerMobile = useAepsStore(state => state.setCustomerMobile);
  const setLastPidData = useAepsStore(state => state.setLastPidData);
  const setLastTxnResult = useAepsStore(state => state.setLastTxnResult);
  const setActiveService = useAepsStore(state => state.setActiveService);
  const setMerchantReferenceKey = useAepsStore(
    state => state.setMerchantReferenceKey,
  );
  const setSelectedBank = useAepsStore(state => state.setSelectedBank);
  const setBanks = useAepsStore(state => state.setBanks);
  const setSelectedDevice = useAepsStore(state => state.setSelectedDevice);
  const setRdPackageName = useAepsStore(state => state.setRdPackageName);
  const setBalanceEnquiryError = useAepsStore(
    state => state.setBalanceEnquiryError,
  );

  const authUser = useAppSelector(state => state.auth.user);
  const retailerMobile =
    (authUser as { mobile?: string; phone?: string } | null)?.mobile ||
    (authUser as { mobile?: string; phone?: string } | null)?.phone ||
    '';

  const [deviceOk, setDeviceOk] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);
  const hydrated = useRef(false);
  const loginAlertShown = useRef(false);

  const banksQuery = useAepsBanks(true);

  const bank = useMemo(
    () =>
      banks.find(
        item =>
          item.id === selectedBankId ||
          item.iin === selectedBankIin ||
          String(item.iin) === String(selectedBankIin),
      ),
    [banks, selectedBankId, selectedBankIin],
  );

  const hasBalance = Number.isFinite(result?.balance);
  const busy = phase !== 'idle' || isBalanceEnquiryInFlight();

  useEffect(() => {
    setActiveService('balance_enquiry');
  }, [setActiveService]);

  useEffect(() => {
    if (banksQuery.data?.length) {
      setBanks(banksQuery.data);
    }
  }, [banksQuery.data, setBanks]);

  useEffect(() => {
    if (
      result &&
      (isSuccessAepsStatus(result.status) || Number.isFinite(result.balance))
    ) {
      setResultOpen(true);
    }
  }, [result]);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (hydrated.current) {
        return;
      }
      hydrated.current = true;
      const draft = await aepsLocalCache.getBalanceEnquiryDraft();
      if (!alive) {
        return;
      }
      const current = useAepsStore.getState();
      if (draft?.aadhaar && !current.aadhaarNumber) {
        setAadhaarNumber(draft.aadhaar);
      }
      if (draft?.mobile && !current.customerMobile) {
        setCustomerMobile(draft.mobile);
      }
      if (draft?.bankIin && !current.selectedBankIin) {
        setSelectedBank(draft.bankId || null, draft.bankIin);
      }
      const cachedDevice = await aepsLocalCache.getDevice();
      if (alive && cachedDevice?.deviceType && !useAepsStore.getState().selectedDevice) {
        setSelectedDevice(cachedDevice.deviceType);
        setRdPackageName(cachedDevice.packageName);
      }
      const cachedKey = await resolveMerchantReferenceKey();
      if (alive && cachedKey && !useAepsStore.getState().merchantReferenceKey) {
        setMerchantReferenceKey(cachedKey);
      }
    })();
    return () => {
      alive = false;
    };
  }, [
    setAadhaarNumber,
    setCustomerMobile,
    setMerchantReferenceKey,
    setRdPackageName,
    setSelectedBank,
    setSelectedDevice,
  ]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const cachedKey = await aepsLocalCache.getMerchantReferenceKey();
      if (cachedKey && !merchantReferenceKey) {
        setMerchantReferenceKey(cachedKey);
      }
      // Package lookup only — never RD INFO (that opens another Android activity).
      const device =
        selectedDevice || (await aepsLocalCache.getDevice())?.deviceType;
      if (!device) {
        if (alive) {
          setDeviceOk(false);
        }
        return;
      }
      try {
        const pkg = await biometricService.resolvePackage(device);
        if (alive) {
          setDeviceOk(Boolean(pkg));
        }
      } catch {
        if (alive) {
          setDeviceOk(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [merchantReferenceKey, selectedDevice, setMerchantReferenceKey]);

  useEffect(() => {
    if (!aadhaar && !mobile && !selectedBankIin) {
      return;
    }
    void aepsLocalCache.setBalanceEnquiryDraft({
      aadhaar,
      mobile,
      bankId: selectedBankId || '',
      bankIin: selectedBankIin || '',
    });
  }, [aadhaar, mobile, selectedBankId, selectedBankIin]);

  const onAadhaarChange = useCallback(
    (text: string) => {
      setAadhaarNumber(text.replace(/\D/g, '').slice(0, 12));
    },
    [setAadhaarNumber],
  );

  const onMobileChange = useCallback(
    (text: string) => {
      setCustomerMobile(text.replace(/\D/g, '').slice(0, 10));
    },
    [setCustomerMobile],
  );

  const onCapture = useCallback(() => {
    if (busy) {
      return;
    }
    void startBalanceEnquiryCapture(retailerMobile);
  }, [busy, retailerMobile]);

  const onCheckBalance = useCallback(() => {
    if (busy) {
      return;
    }
    void startBalanceEnquiryCapture(retailerMobile, { skipCapture: true });
  }, [busy, retailerMobile]);

  useEffect(() => {
    const msg = error || '';
    if (!/reference key|merchant login/i.test(msg)) {
      loginAlertShown.current = false;
      return;
    }
    if (loginAlertShown.current) {
      return;
    }
    loginAlertShown.current = true;
    Alert.alert('Merchant Login Required', msg, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'GO TO LOGIN',
        onPress: () => navigation.navigate('PlaceFinger'),
      },
    ]);
  }, [error, navigation]);

  return (
    <DmtScreen
      title="Balance Enquiry"
      subtitle="Check customer bank balance via AEPS"
      onBack={() => navigation.goBack()}>
      <DmtCard style={styles.card}>
        <Text style={styles.section}>Customer Aadhaar</Text>
        <FormField
          label="Aadhaar Number"
          placeholder="12-digit Aadhaar"
          keyboardType="number-pad"
          maxLength={12}
          value={aadhaar}
          onChangeText={onAadhaarChange}
          editable={!busy}
        />
        <FormField
          label="Customer Mobile"
          placeholder="10-digit mobile"
          keyboardType="phone-pad"
          maxLength={10}
          value={mobile}
          onChangeText={onMobileChange}
          editable={!busy}
        />
      </DmtCard>

      <DmtCard style={styles.card}>
        <Text style={styles.section}>Bank Selection</Text>
        <Pressable
          style={styles.bankRow}
          disabled={busy}
          onPress={() => navigation.navigate('SelectBank')}>
          <BankLogoBadge bankName={bank?.name} size={44} />
          <View style={styles.bankCopy}>
            <Text style={styles.bankName}>{bank?.name || 'Select bank'}</Text>
            <Text style={styles.bankMeta}>
              IIN · {selectedBankIin || bank?.iin || '—'}
            </Text>
          </View>
          <MaterialCommunityIcons
            name="chevron-right"
            size={22}
            color={Colors.tabInactive}
          />
        </Pressable>
      </DmtCard>

      <DmtCard style={styles.card}>
        <Text style={styles.section}>Customer fingerprint</Text>
        <View style={styles.deviceRow}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: deviceOk ? Colors.success : Colors.danger },
            ]}
          />
          <Text style={styles.deviceText}>
            {deviceOk
              ? `Device ready · ${selectedDevice || 'mantra'}`
              : 'Device not ready — check OTG / RD Service'}
          </Text>
        </View>
        <View style={styles.deviceRow}>
          <MaterialCommunityIcons
            name={lastPidData ? 'fingerprint' : 'fingerprint-off'}
            size={18}
            color={lastPidData ? Colors.successDark : Colors.body}
          />
          <Text style={styles.deviceText}>
            {lastPidData
              ? 'Fingerprint captured — ready to check balance'
              : 'Tap Capture Fingerprint to open Mantra scanner'}
          </Text>
        </View>
        <GradientButton
          title={busy && phase !== 'checking' ? phaseLabel(phase) : 'Capture Fingerprint'}
          loading={busy && phase !== 'checking'}
          disabled={busy}
          onPress={onCapture}
          style={styles.captureBtn}
        />
        {lastPidData ? (
          <GradientButton
            title={phase === 'checking' ? 'Checking balance...' : 'Check Balance'}
            loading={phase === 'checking'}
            disabled={busy}
            onPress={onCheckBalance}
            style={styles.captureBtn}
          />
        ) : null}
      </DmtCard>

      {hasBalance || result ? (
        <DmtCard style={styles.balanceCard}>
          <View style={styles.balanceBankRow}>
            <BankLogoBadge bankName={result?.bankName || bank?.name} size={48} />
            <View style={styles.bankCopy}>
              <Text style={styles.balanceBankLabel}>Bank name</Text>
              <Text style={styles.balanceBankName}>
                {result?.bankName || bank?.name || '—'}
              </Text>
            </View>
          </View>
          <Text style={styles.balanceLabel}>Bank account balance</Text>
          <Text style={styles.balanceValue}>
            {hasBalance ? formatINR(result?.balance as number) : '—'}
          </Text>
          {result?.customerName ? (
            <Text style={styles.balanceName}>{result.customerName}</Text>
          ) : null}
          {result?.accountNumber ? (
            <Text style={styles.balanceMeta}>
              Account · {result.accountNumber}
            </Text>
          ) : null}
          {result?.status ? (
            <Text style={styles.balanceMeta}>Status · {result.status}</Text>
          ) : null}
          {result?.externalRef ? (
            <Text style={styles.balanceMeta}>
              External Reference · {result.externalRef}
            </Text>
          ) : null}
          {result?.rrn ? (
            <Text style={styles.balanceMeta}>RRN · {result.rrn}</Text>
          ) : null}
          {result?.transactionId && result.transactionId !== result.externalRef ? (
            <Text style={styles.balanceMeta}>
              Reference · {result.transactionId}
            </Text>
          ) : null}
        </DmtCard>
      ) : null}

      {error ? (
        <View style={styles.errorCard}>
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={20}
            color={Colors.danger}
          />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <Modal visible={busy} transparent animationType="fade">
        <View style={styles.loaderRoot}>
          <View style={styles.loaderCard}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loaderTitle}>{phaseLabel(phase)}</Text>
            <Text style={styles.loaderSub}>Please do not close the app</Text>
          </View>
        </View>
      </Modal>

      <BalanceResultModal
        visible={resultOpen && (hasBalance || isSuccessAepsStatus(result?.status || ''))}
        balance={result?.balance}
        bankName={result?.bankName || bank?.name}
        accountNumber={result?.accountNumber}
        aadhaar={aadhaar}
        rrn={result?.rrn}
        transactionId={result?.transactionId}
        customerName={result?.customerName}
        status={result?.status}
        onClose={() => setResultOpen(false)}
        onNewEnquiry={() => {
          setResultOpen(false);
          setLastTxnResult(null);
          setLastPidData(null);
          setBalanceEnquiryError(null);
        }}
      />
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  card: { marginBottom: Spacing.md },
  section: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
    marginBottom: Spacing.md,
  },
  bankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  bankCopy: { flex: 1 },
  bankName: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  bankMeta: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  deviceText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  captureBtn: { marginTop: Spacing.md },
  balanceCard: {
    marginBottom: Spacing.md,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  balanceBankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  balanceBankLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.body,
  },
  balanceBankName: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    marginTop: 2,
  },
  balanceLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  balanceValue: {
    marginTop: 4,
    fontFamily: FontFamily.bold,
    fontSize: 32,
    color: Colors.heading,
  },
  balanceName: {
    marginTop: 6,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  balanceMeta: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  errorCard: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'flex-start',
    backgroundColor: '#FEF2F2',
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  errorText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.danger,
    lineHeight: 20,
  },
  loaderRoot: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  loaderCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: Colors.white,
    borderRadius: Radius['2xl'],
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadow.soft,
  },
  loaderTitle: {
    marginTop: Spacing.lg,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    textAlign: 'center',
  },
  loaderSub: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
});

export const BalanceEnquiryScreen = memo(BalanceEnquiryScreenComponent);
