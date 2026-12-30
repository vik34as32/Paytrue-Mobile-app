import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ProcessingScreen as TransactionProcessingUI,
  type TransactionProcessingPhase,
} from '@/components/TransactionProcessing';
import { useDmtPostTxnRefresh } from '@/modules/dmt/hooks/useDmtPostTxnRefresh';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { dmtService } from '@/modules/dmt/services/dmt.service';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import {
  isSuccessTxnStatus,
  isTerminalTxnStatus,
} from '@/modules/dmt/utils/kycStatus';

type Props = NativeStackScreenProps<DmtStackParamList, 'Processing'>;

const POLL_MS = 2500;
const MAX_POLLS = 40;

const ProcessingScreenComponent = ({ navigation }: Props) => {
  const started = useRef(false);
  const [phase, setPhase] = useState<TransactionProcessingPhase>('processing');
  const [statusHint, setStatusHint] = useState('Initiating transfer…');
  const [errorMessage, setErrorMessage] = useState<string | undefined>();

  const setPendingTransferMpin = useDmtStore(
    state => state.setPendingTransferMpin,
  );
  const setPendingTransferOtp = useDmtStore(
    state => state.setPendingTransferOtp,
  );
  const setReceipt = useDmtStore(state => state.setReceipt);
  const setTxnReference = useDmtStore(state => state.setTxnReference);
  const setWorkflowStep = useDmtStore(state => state.setWorkflowStep);
  const showToast = useDmtStore(state => state.showToast);
  const refreshAfterTxn = useDmtPostTxnRefresh();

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
      // Snapshot store at call time (same fields website uses after OTP+MPIN)
      const state = useDmtStore.getState();
      const {
        remitter,
        selectedBeneficiary,
        transferMode,
        transferAmount,
        transferRemarks,
        charges,
        referenceKey,
        otpReference,
        pendingTransferMpin,
        pendingTransferOtp,
      } = state;

      console.log('[DMT] Processing mount — preparing final transfer', {
        hasRemitter: Boolean(remitter?.mobile),
        hasBeneficiary: Boolean(selectedBeneficiary?.id),
        hasMpin: Boolean(pendingTransferMpin),
        hasOtp: Boolean(pendingTransferOtp),
        referenceKey: otpReference || referenceKey || null,
        amount: transferAmount,
        mode: transferMode,
      });

      if (!remitter?.mobile || !selectedBeneficiary?.id) {
        console.log('[DMT] Early return — transfer details incomplete');
        showToast('Transfer details incomplete');
        navigation.goBack();
        return;
      }

      if (!pendingTransferMpin) {
        console.log('[DMT] Early return — MPIN missing before transfer');
        showToast('Please verify MPIN before transfer');
        navigation.goBack();
        return;
      }

      // Only lock after preflight so a missing-MPIN goBack can retry
      started.current = true;
      const transferMpin = pendingTransferMpin;
      const transferOtp = pendingTransferOtp;

      try {
        setWorkflowStep('transfer');
        setStatusHint('Executing transfer…');
        console.log('[DMT] Calling Final Transaction API');
        const result = await dmtService.transfer({
          senderMobile: remitter.mobile,
          beneficiaryId: selectedBeneficiary.id,
          amount: Number(transferAmount),
          transferMode,
          remarks: transferRemarks,
          referenceKey: otpReference || referenceKey || undefined,
          otp: transferOtp || undefined,
          mpin: transferMpin,
        });
        console.log('[DMT] Transaction Response', {
          status: result.status,
          reference: result.reference,
        });

        setPendingTransferMpin('');
        setPendingTransferOtp('');

        let reference = result.reference;
        let status = result.status;
        setTxnReference(reference);

        if (!isTerminalTxnStatus(status) && reference) {
          setStatusHint(`Status: ${status || 'PENDING'}`);
          for (let i = 0; i < MAX_POLLS; i += 1) {
            await new Promise<void>(resolve => {
              setTimeout(() => resolve(), POLL_MS);
            });
            const polled = await dmtService.getTransactionStatus(reference);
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
          (await dmtService.calculateCharges(
            Number(transferAmount),
            transferMode,
          ));

        const apiMessage =
          typeof result.raw?.message === 'string' ? result.raw.message : '';
        const transferredOk =
          isSuccessTxnStatus(status) ||
          result.raw?.success === true ||
          /transferred successfully/i.test(apiMessage);

        const receipt = dmtService.buildReceipt({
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

        if (transferredOk) {
          console.log('[DMT] Navigate Success', apiMessage || status);
          showToast(apiMessage || 'Money transferred successfully');
          void refreshAfterTxn();
          setPhase('success');
        } else {
          console.log('[DMT] Transfer terminal non-success', status);
          setErrorMessage(apiMessage || `Transfer ${status || 'FAILED'}`);
          setPhase('failed');
        }
      } catch (error) {
        console.log('[DMT] Transfer exception', error);
        setPendingTransferMpin('');
        setPendingTransferOtp('');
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
    setPendingTransferMpin,
    setPendingTransferOtp,
    setReceipt,
    setTxnReference,
    setWorkflowStep,
    showToast,
  ]);

  const onSuccessComplete = useCallback(() => {
    console.log('[DMT] Navigate SuccessReceipt');
    navigation.replace('SuccessReceipt');
  }, [navigation]);

  const receipt = useDmtStore(state => state.receipt);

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
