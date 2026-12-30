import React, { memo, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { MpinKeypad } from '@/modules/dmt/components/MpinKeypad';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import { navigationRef } from '@/navigation/navigationRef';

type Props = NativeStackScreenProps<DmtStackParamList, 'EnterMpin'>;

/**
 * MPIN is not exposed by the current DMT backend.
 * Kept as an optional local gate; production transfer flow uses
 * TransferMoney → ConfirmTransfer → TransferOtp instead.
 */
const EnterMpinScreenComponent = ({ navigation }: Props) => {
  const [mpin, setMpin] = useState('');
  const [loading, setLoading] = useState(false);
  const setMpinVerified = useDmtStore(state => state.setMpinVerified);
  const showToast = useDmtStore(state => state.showToast);

  useEffect(() => {
    if (mpin.length !== 4 || loading) {
      return;
    }

    const verify = async () => {
      setLoading(true);
      try {
        // Local acceptance only — no DMT MPIN API on backend.
        if (mpin.length !== 4) {
          throw new Error('Enter a valid 4-digit MPIN');
        }
        setMpinVerified(true);
        showToast('MPIN verified');
        navigation.navigate('ConfirmTransfer');
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Invalid MPIN');
        setMpin('');
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, [loading, mpin, navigation, setMpinVerified, showToast]);

  return (
    <DmtScreen
      title="Enter MPIN"
      subtitle="Authenticate to continue"
      onBack={() => navigation.goBack()}
      scrollable={false}
      loading={loading}>
      <Text style={styles.hint}>Enter your 4-digit MPIN</Text>
      <MpinKeypad
        value={mpin}
        onChange={setMpin}
        onBiometric={() => showToast('Use device biometric if enabled')}
      />
      <Pressable
        onPress={() => {
          if (navigationRef.isReady()) {
            navigationRef.navigate('ForgotMpin', { source: 'app' });
          }
        }}>
        <Text style={styles.forgot}>Forgot MPIN?</Text>
      </Pressable>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  hint: {
    textAlign: 'center',
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    marginBottom: Spacing.xl,
  },
  forgot: {
    marginTop: Spacing.lg,
    textAlign: 'center',
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.dmtPrimary,
  },
});

export const EnterMpinScreen = memo(EnterMpinScreenComponent);
