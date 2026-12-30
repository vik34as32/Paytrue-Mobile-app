import React, { useCallback, type ComponentType } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Dmt3StackParamList } from '@/modules/dmt3/navigation/types';
import { useDmt3Store } from '@/modules/dmt3/store/dmt3.store';

type Dmt3Nav = NativeStackNavigationProp<Dmt3StackParamList>;

const isOtpPendingRemitter = (status?: string | null): boolean => {
  const s = (status || '').toUpperCase();
  return s.includes('OTP') || s.includes('PENDING_VERIFY');
};

/**
 * Reset to remitter search when no verified remitter is in session.
 * OTP-pending remitters must complete VerifyOtp first.
 */
export function useRequireVerifiedRemitter(): boolean {
  const navigation = useNavigation<Dmt3Nav>();
  const remitter = useDmt3Store(state => state.remitter);

  const ok =
    Boolean(remitter?.mobile) && !isOtpPendingRemitter(remitter?.status);

  useFocusEffect(
    useCallback(() => {
      if (ok) {
        return;
      }
      navigation.reset({
        index: 0,
        routes: [{ name: 'RmtSearch' }],
      });
    }, [navigation, ok]),
  );

  return ok;
}

/**
 * Reset to beneficiaries when no beneficiary is selected for transfer.
 */
export function useRequireSelectedBeneficiary(): boolean {
  const navigation = useNavigation<Dmt3Nav>();
  const remitter = useDmt3Store(state => state.remitter);
  const selectedBeneficiary = useDmt3Store(state => state.selectedBeneficiary);

  const ok = Boolean(selectedBeneficiary?.id);

  useFocusEffect(
    useCallback(() => {
      if (ok) {
        return;
      }
      if (!remitter?.mobile || isOtpPendingRemitter(remitter?.status)) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'RmtSearch' }],
        });
        return;
      }
      navigation.reset({
        index: 0,
        routes: [{ name: 'BeneficiaryList' }],
      });
    }, [navigation, ok, remitter?.mobile, remitter?.status]),
  );

  return ok;
}

/** HOC: require verified remitter or reset to RmtSearch. */
export function withRequireVerifiedRemitter<P extends object>(
  Screen: ComponentType<P>,
): ComponentType<P> {
  const Guarded = (props: P) => {
    const ok = useRequireVerifiedRemitter();
    if (!ok) {
      return null;
    }
    return <Screen {...props} />;
  };
  Guarded.displayName = `withRequireVerifiedRemitter(${
    Screen.displayName || Screen.name || 'Screen'
  })`;
  return Guarded;
}

/** HOC: require selected beneficiary (and remitter) or reset. */
export function withRequireSelectedBeneficiary<P extends object>(
  Screen: ComponentType<P>,
): ComponentType<P> {
  const Guarded = (props: P) => {
    const ok = useRequireSelectedBeneficiary();
    if (!ok) {
      return null;
    }
    return <Screen {...props} />;
  };
  Guarded.displayName = `withRequireSelectedBeneficiary(${
    Screen.displayName || Screen.name || 'Screen'
  })`;
  return Guarded;
}
