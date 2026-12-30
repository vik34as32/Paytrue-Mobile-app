import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ProcessingScreen as TransactionProcessingUI,
  type TransactionProcessingPhase,
} from '@/components/TransactionProcessing';
import { useDmt3PostTxnRefresh } from '@/modules/dmt3/hooks/useDmt3PostTxnRefresh';
import type { Dmt3StackParamList } from '@/modules/dmt3/navigation/types';
import { dmt3Service } from '@/modules/dmt3/services/dmt3.service';
import { useDmt3Store } from '@/modules/dmt3/store/dmt3.store';
import { takeDmt3PayoutMpin } from '@/modules/dmt3/utils/ephemeralMpin';
import {
  isSuccessTxnStatus,
  isTerminalTxnStatus,
} from '@/modules/dmt3/utils/kycStatus';

type Props = NativeStackScreenProps<Dmt3StackParamList, 'Processing'>;

const POLL_MS = 2500;
const MAX_POLLS = 40;

const ProcessingScreenComponent = ({ navigation }: Props) => {
  const started = useRef(false);
  const openedSuccess = useRef(false);
  const [phase, setPhase] = useState<TransactionProcessingPhase>('processing');
  const [statusHint, setStatusHint] = useState('Initiating transfer…');
  const [errorMessage, setErrorMessage] = useState<string | undefined>();

  const setReceipt = useDmt3Store(state => state.setReceipt);
  const setTxnReference = useDmt3Store(state => state.setTxnReference);
  const setWorkflowStep = useDmt3Store(state => state.setWorkflowStep);
  const setIdempotencyKey = useDmt3Store(state => state.setIdempotencyKey);
  const showToast = useDmt3Store(state => state.showToast);
  const refreshAfterTxn = useDmt3PostTxnRefresh();

  useEffect(() => {
    navigation.setOptions({ gestureEnabled: false });
  }, [navigation]);

  useEffect(() => {
    const unsub = navigation.addListener('beforeRemove', e => {
      if (phase === 'processing') {
        e.preventDefault();
      }
    });
    return unsub;
  }, [navigation, phase]);

  useEffect(() => {
    if (started.current) {
      return;
    }

    const run = async () => {
      const state = useDmt3Store.getState();
      const {
        remitter,
        selectedBeneficiary,
        transferMode,
        transferAmount,
        transferRemarks,
        charges,
        idempotencyKey,
      } = state;

      if (!remitter?.mobile || !selectedBeneficiary?.id) {
        showToast('Transfer details incomplete');
        navigation.goBack();
        return;
      }

      const transferMpin = takeDmt3PayoutMpin();
      if (!/^\d{4}$/.test(transferMpin)) {
        showToast('Please verify MPIN before transfer');
        navigation.goBack();
        return;
      }

      const key = idempotencyKey || state.ensureIdempotencyKey();
      started.current = true;

      try {
        setWorkflowStep('transfer');
        setStatusHint('Executing transfer…');
        const result = await dmt3Service.payout({
          beneficiaryId: selectedBeneficiary.id,
          amount: Number(transferAmount),
          transferMode,
          mpin: transferMpin,
          remitterMobile: remitter.mobile,
          payerName: remitter.name,
          email: remitter.email,
          remarks: transferRemarks,
          idempotencyKey: key,
        });

        let reference = result.reference;
        let status = result.status;
        let latestRaw = result.raw;
        setTxnReference(reference);

        if (!isTerminalTxnStatus(status) && reference) {
          setStatusHint(`Status: ${status || 'PENDING'}`);
          for (let i = 0; i < MAX_POLLS; i += 1) {
            await new Promise<void>(resolve => {
              setTimeout(() => resolve(), POLL_MS);
            });
            const polled = await dmt3Service.getTransactionStatus(reference);
            status = polled.status;
            reference = polled.reference || reference;
            latestRaw = { ...latestRaw, ...polled.raw };
            setStatusHint(`Status: ${status}`);
            setTxnReference(reference);
            if (isTerminalTxnStatus(status)) {
              break;
            }
          }
        }

        const receiptCharges =
          charges ||
          (await dmt3Service.calculateCharges(
            Number(transferAmount),
            transferMode,
          ));

        const apiMessage =
          typeof latestRaw?.message === 'string' ? latestRaw.message : '';
        const transferredOk =
          isSuccessTxnStatus(status) ||
          latestRaw?.success === true ||
          String(latestRaw?.apiOutcome || '').toUpperCase() === 'SUCCESS' ||
          String(latestRaw?.providerStatus || '').toUpperCase() === 'SUCCESS' ||
          /transfer successful|transferred successfully/i.test(apiMessage);

        const receipt = dmt3Service.buildReceipt({
          remitter,
          beneficiary: selectedBeneficiary,
          amount: Number(transferAmount),
          mode: transferMode,
          remarks: transferRemarks,
          charges: receiptCharges,
          status: transferredOk ? 'SUCCESS' : status,
          reference,
          raw: latestRaw,
        });
        setReceipt(receipt);
        setWorkflowStep('receipt');
        setIdempotencyKey('');

        if (transferredOk) {
          if (!openedSuccess.current) {
            openedSuccess.current = true;
            void refreshAfterTxn();
            navigation.replace('Dmt3Success', {
              transaction: latestRaw,
            });
          }
          return;
        }

        setErrorMessage(apiMessage || `Transfer ${status || 'FAILED'}`);
        setPhase('failed');
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Transfer failed';
        setErrorMessage(message);
        setPhase('failed');
      }
    };

    void run();
  }, [
    navigation,
    refreshAfterTxn,
    setIdempotencyKey,
    setReceipt,
    setTxnReference,
    setWorkflowStep,
    showToast,
  ]);

  const onSuccessComplete = useCallback(() => {
    if (openedSuccess.current) {
      return;
    }
    openedSuccess.current = true;
    navigation.replace('Dmt3Success', {
      transaction: useDmt3Store.getState().receipt,
    });
  }, [navigation]);

  const receipt = useDmt3Store(state => state.receipt);

  const onRetry = useCallback(() => {
    if (receipt) {
      navigation.replace('SuccessReceipt');
      return;
    }
    navigation.goBack();
  }, [navigation, receipt]);

  return (
    <TransactionProcessingUI
      service="DMT"
      phase={phase}
      statusHint={statusHint}
      errorMessage={errorMessage}
      onRetry={onRetry}
      onSuccessComplete={onSuccessComplete}
    />
  );
};

export const ProcessingScreen = memo(ProcessingScreenComponent);
