import React, { memo, useCallback, useEffect } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UpiAtmProcessingView } from '@/modules/aeps/components/upiatm/ProcessingScreen';
import { useUpiAtmPaymentPoll } from '@/modules/aeps/hooks/useUpiAtmPaymentPoll';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { useUpiAtmStore } from '@/modules/aeps/store/upiAtm.store';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<AepsStackParamList, 'UpiAtmProcessing'>;

/**
 * Processing screen — continues existing 3s status poll and auto-navigates
 * to Success / Failed. Back gesture disabled while waiting.
 */
const UpiAtmProcessingScreenComponent = ({ navigation }: Props) => {
  const amount = useUpiAtmStore(state => state.amount);
  const status = useUpiAtmStore(state => state.status);
  const outcome = useUpiAtmStore(state => state.outcome);

  const onTerminal = useCallback(
    (next: 'SUCCESS' | 'FAILED' | 'EXPIRED') => {
      navigation.replace(next === 'SUCCESS' ? 'UpiAtmSuccess' : 'UpiAtmFailed');
    },
    [navigation],
  );

  useUpiAtmPaymentPoll({
    enabled: !outcome,
    onTerminal,
  });

  useEffect(() => {
    navigation.setOptions({ gestureEnabled: false });
  }, [navigation]);

  useEffect(() => {
    const unsub = navigation.addListener('beforeRemove', e => {
      if (!outcome) {
        e.preventDefault();
      }
    });
    return unsub;
  }, [navigation, outcome]);

  return (
    <UpiAtmProcessingView
      title="Processing Transaction"
      subtitle="Please wait while we are processing your request."
      amountLabel={formatINR(amount)}
      statusLabel={status || 'PENDING'}
      lockBack
    />
  );
};

export const UpiAtmProcessingScreen = memo(UpiAtmProcessingScreenComponent);
