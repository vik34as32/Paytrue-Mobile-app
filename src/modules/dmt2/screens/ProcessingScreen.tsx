import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ProcessingScreen as TransactionProcessingUI,
  type TransactionProcessingPhase,
} from '@/components/TransactionProcessing';
import { useDmt2PostTxnRefresh } from '@/modules/dmt2/hooks/useDmt2PostTxnRefresh';
import type { Dmt2StackParamList } from '@/modules/dmt2/navigation/types';
import { dmt2Service } from '@/modules/dmt2/services/dmt2.service';
import { useDmt2Store } from '@/modules/dmt2/store/dmt2.store';
import {
  isSuccessTxnStatus,
  isTerminalTxnStatus,
} from '@/modules/dmt2/utils/kycStatus';

type Props = NativeStackScreenProps<Dmt2StackParamList, 'Processing'>;

const POLL_MS = 2500;
const MAX_POLLS = 40;

const ProcessingScreenComponent = ({ navigation }: Props) => {
  const started = useRef(false);
  const [phase, setPhase] = useState<TransactionProcessingPhase>('processing');
  const [statusHint, setStatusHint] = useState('Initiating transfer…');
  const [errorMessage, setErrorMessage] = useState<string | undefined>();

  const setPendingTransferMpin = useDmt2Store(
    state => state.setPendingTransferMpin,
  );
  const setReceipt = useDmt2Store(state => state.setReceipt);
  const setTxnReference = useDmt2Store(state => state.setTxnReference);
  const setWorkflowStep = useDmt2Store(state => state.setWorkflowStep);
  const setIdempotencyKey = useDmt2Store(state => state.setIdempotencyKey);
  const showToast = useDmt2Store(state => state.showToast);
  const refreshAfterTxn = useDmt2PostTxnRefresh();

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
      const state = useDmt2Store.getState();
      const {
        remitter,
        selectedBeneficiary,
        transferMode,
        transferAmount,
        transferRemarks,
        charges,
        pendingTransferMpin,
        idempotencyKey,
      } = state;

      if (!remitter?.mobile || !selectedBeneficiary?.id) {
        showToast('Transfer details incomplete');
        navigation.goBack();
        return;
      }

      if (!pendingTransferMpin) {
        showToast('Please verify MPIN before transfer');
        navigation.goBack();
        return;
      }

      const key = idempotencyKey || state.ensureIdempotencyKey();
      started.current = true;
      const transferMpin = pendingTransferMpin;

      try {
        setWorkflowStep('transfer');
        setStatusHint('Executing transfer…');
        const result = await dmt2Service.payout({
          beneficiaryId: selectedBeneficiary.id,
          amount: Number(transferAmount),
          transferMode,
          mpin: transferMpin,
          remitterMobile: remitter.mobile,
          payerName: remitter.name,
          remarks: transferRemarks,
          idempotencyKey: key,
        });

        setPendingTransferMpin('');

        let reference = result.reference;
        let status = result.status;
        setTxnReference(reference);

        if (!isTerminalTxnStatus(status) && reference) {
          setStatusHint(`Status: ${status || 'PENDING'}`);
          for (let i = 0; i < MAX_POLLS; i += 1) {
            await new Promise<void>(resolve => {
              setTimeout(() => resolve(), POLL_MS);
            });
            const polled = await dmt2Service.getTransactionStatus(reference);
            status = polled.status;
            reference = polled.reference || reference;
            setStatusHint(`Status: ${status}`);
            setTxnReference(reference);
            if (isTerminalTxnStatus(status)) {
              break;
            }
          }
        }

        const receiptCharges =
          charges ||
          (await dmt2Service.calculateCharges(
            Number(transferAmount),
            transferMode,
          ));

        const apiMessage =
          typeof result.raw?.message === 'string' ? result.raw.message : '';
        const transferredOk =
          isSuccessTxnStatus(status) ||
          result.raw?.success === true ||
          /transferred successfully/i.test(apiMessage);

        const receipt = dmt2Service.buildReceipt({
          remitter,
          beneficiary: selectedBeneficiary,
          amount: Number(transferAmount),
          mode: transferMode,
          remarks: transferRemarks,
          charges: receiptCharges,
          status: transferredOk ? 'SUCCESS' : status,
          reference,
          raw: result.raw,
        });
        setReceipt(receipt);
        setWorkflowStep('receipt');
        setIdempotencyKey('');

        if (transferredOk) {
          showToast(apiMessage || 'Money transferred successfully');
          void refreshAfterTxn();
          setPhase('success');
        } else {
          setErrorMessage(apiMessage || `Transfer ${status || 'FAILED'}`);
          setPhase('failed');
        }
      } catch (error) {
        setPendingTransferMpin('');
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
    setPendingTransferMpin,
    setReceipt,
    setTxnReference,
    setWorkflowStep,
    showToast,
  ]);

  const onSuccessComplete = useCallback(() => {
    navigation.replace('SuccessReceipt');
  }, [navigation]);

  const receipt = useDmt2Store(state => state.receipt);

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
