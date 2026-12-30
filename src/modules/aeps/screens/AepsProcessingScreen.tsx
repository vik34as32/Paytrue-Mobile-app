import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ProcessingScreen as TransactionProcessingUI,
  mapAepsServiceToProcessing,
  type TransactionProcessingPhase,
  type TransactionProcessingService,
  type TransactionProcessingStep,
} from '@/components/TransactionProcessing';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { aepsBalanceEnquiryService } from '@/modules/aeps/services/aepsBalanceEnquiry';
import { aepsCashWithdrawalService } from '@/modules/aeps/services/aepsCashWithdrawal';
import { aepsService } from '@/modules/aeps/services/aeps.service';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import type { AepsTxnResult } from '@/modules/aeps/types';
import {
  AepsApiError,
  isSuccessAepsStatus,
  isTerminalAepsStatus,
} from '@/modules/aeps/utils/aepsHelpers';
import { aepsLocalCache } from '@/modules/aeps/utils/aepsLocalCache';
import { resolveMerchantReferenceKey } from '@/modules/aeps/utils/resolveMerchantReferenceKey';
import {
  buildCashProcessingSteps,
  evaluateSettlementOutcome,
  hasWalletUpdateEvidence,
  logSettlement,
  requiresWalletSettlement,
  stepsFromSettlementProgress,
} from '@/modules/aeps/utils/aepsSettlement';

type Props = NativeStackScreenProps<AepsStackParamList, 'AepsProcessing'>;

const AepsProcessingScreenComponent = ({ navigation }: Props) => {
  const started = useRef(false);
  const [phase, setPhase] = useState<TransactionProcessingPhase>('processing');
  const [statusHint, setStatusHint] = useState(
    'Submitting biometric transaction…',
  );
  const [steps, setSteps] = useState<TransactionProcessingStep[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | undefined>();
  const [uiService, setUiService] =
    useState<TransactionProcessingService>('CASH_WITHDRAWAL');

  const activeService = useAepsStore(state => state.activeService);
  const selectedBankIin = useAepsStore(state => state.selectedBankIin);
  const customerMobile = useAepsStore(state => state.customerMobile);
  const aadhaarNumber = useAepsStore(state => state.aadhaarNumber);
  const amount = useAepsStore(state => state.amount);
  const lastPidData = useAepsStore(state => state.lastPidData);
  const setLastTxnResult = useAepsStore(state => state.setLastTxnResult);
  const setExternalRef = useAepsStore(state => state.setExternalRef);
  const setMerchantReferenceKey = useAepsStore(
    state => state.setMerchantReferenceKey,
  );

  const applyCashProgress = useCallback(
    (result: AepsTxnResult) => {
      if (
        activeService !== 'cash_deposit' &&
        activeService !== 'cash_withdrawal'
      ) {
        return;
      }
      const evaluation = evaluateSettlementOutcome(result.raw, {
        requireWalletFields: true,
      });
      setSteps(
        stepsFromSettlementProgress(
          activeService,
          evaluation.statuses,
          evaluation.outcome === 'SUCCESS' || evaluation.outcome === 'FAILED'
            ? evaluation.outcome
            : 'PROCESSING',
          { walletEvidence: hasWalletUpdateEvidence(result.raw) },
        ),
      );
      setStatusHint(evaluation.reason || `Status: ${result.status}`);
      logSettlement('progress', {
        externalRef: result.externalRef,
        outcome: evaluation.outcome,
        reason: evaluation.reason,
        statuses: evaluation.statuses,
        message: result.message,
      });
    },
    [activeService],
  );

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
    const mapped = mapAepsServiceToProcessing(activeService);
    if (mapped) {
      setUiService(mapped);
    }
  }, [activeService]);

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;

    const run = async () => {
      if (
        !activeService ||
        activeService === 'upi_atm' ||
        activeService === 'history'
      ) {
        navigation.goBack();
        return;
      }
      if (!lastPidData || !selectedBankIin || !customerMobile) {
        setStatusHint('Missing transaction details');
        navigation.goBack();
        return;
      }

      const isCashFlow = requiresWalletSettlement(activeService);

      try {
        if (isCashFlow) {
          setSteps(
            buildCashProcessingSteps(
              activeService as 'cash_deposit' | 'cash_withdrawal',
              'sent',
            ),
          );
          setStatusHint('Sending request to bank…');
        } else {
          setStatusHint(
            activeService === 'balance_enquiry'
              ? 'Checking balance from bank…'
              : 'Calling AEPS API…',
          );
        }

        let result =
          activeService === 'balance_enquiry'
            ? await aepsBalanceEnquiryService.enquire({
                bankIIN: selectedBankIin,
                mobile: customerMobile,
                aadhaar: aadhaarNumber,
                pidDataXml: lastPidData,
                captureType: 'FINGER',
              })
            : activeService === 'cash_withdrawal'
              ? await aepsCashWithdrawalService.withdraw({
                  bankIIN: selectedBankIin,
                  mobile: customerMobile,
                  aadhaar: aadhaarNumber,
                  amount,
                  pidDataXml: lastPidData,
                  captureType: 'FINGER',
                })
              : await aepsService.executeTransaction({
                  service: activeService,
                  bankIIN: selectedBankIin,
                  mobile: customerMobile,
                  aadhaar: aadhaarNumber,
                  amount: amount ? Number(amount) : undefined,
                  pidDataXml: lastPidData,
                  referenceKey:
                    (await resolveMerchantReferenceKey()).trim() || undefined,
                  captureType: 'FINGER',
                  encryptedAadhaar: '',
                });

        setExternalRef(result.externalRef);

        if (isCashFlow) {
          logSettlement('provider_response', {
            externalRef: result.externalRef,
            outcome: result.finalOutcome,
            reason: result.settlementReason,
            statuses: {
              providerStatus: result.providerStatus || '',
              walletStatus: result.walletStatus || '',
              ledgerStatus: result.ledgerStatus || '',
              transactionStatus: result.transactionStatus || '',
            },
            message: result.message,
          });
          applyCashProgress(result);

          const evaluation = evaluateSettlementOutcome(result.raw, {
            requireWalletFields: true,
          });

          if (evaluation.outcome !== 'SUCCESS' && evaluation.outcome !== 'FAILED') {
            setStatusHint('Confirming wallet & ledger…');
            result = await aepsService.pollUntilSettled(result, {
              onProgress: applyCashProgress,
            });
          }

          const finalEval = evaluateSettlementOutcome(result.raw, {
            requireWalletFields: true,
          });
          result = {
            ...result,
            finalOutcome: finalEval.outcome,
            settlementReason: finalEval.reason,
            providerStatus: finalEval.statuses.providerStatus,
            walletStatus: finalEval.statuses.walletStatus,
            ledgerStatus: finalEval.statuses.ledgerStatus,
            transactionStatus: finalEval.statuses.transactionStatus,
            status:
              finalEval.outcome === 'SUCCESS'
                ? 'SUCCESS'
                : finalEval.outcome === 'FAILED'
                  ? result.status && result.status !== 'SUCCESS'
                    ? result.status
                    : 'FAILED'
                  : result.status,
          };

          logSettlement('final_status', {
            externalRef: result.externalRef,
            outcome: finalEval.outcome,
            reason: finalEval.reason,
            statuses: finalEval.statuses,
            message: result.message,
          });

          setLastTxnResult(result);
          applyCashProgress(result);

          if (finalEval.outcome === 'SUCCESS') {
            setStatusHint('Transaction completed');
            setPhase('success');
            return;
          }

          if (finalEval.outcome === 'FAILED') {
            setErrorMessage(
              result.message ||
                finalEval.reason ||
                'Transaction failed',
            );
            setPhase('failed');
            return;
          }

          // Provider may be success but wallet not confirmed — pending receipt
          setErrorMessage(undefined);
          setStatusHint(
            finalEval.reason ||
              'Wallet confirmation pending. Check AEPS ledger.',
          );
          navigation.replace('AepsSuccess');
          return;
        }

        // Non cash-settlement services (BE / MS / Aadhaar Pay)
        if (
          !isSuccessAepsStatus(result.status) &&
          !isTerminalAepsStatus(result.status) &&
          result.externalRef
        ) {
          setStatusHint(`Status: ${result.status || 'PENDING'}`);
          try {
            const polled = await aepsService.pollTransactionStatus(
              result.externalRef,
            );
            if (
              isSuccessAepsStatus(polled.status) ||
              !isSuccessAepsStatus(result.status)
            ) {
              result = {
                ...result,
                status: polled.status || result.status,
                raw: { ...result.raw, statusPoll: polled.raw },
                externalRef: polled.externalRef || result.externalRef,
                rrn: polled.raw
                  ? String(
                      (polled.raw as Record<string, unknown>).rrn || result.rrn,
                    )
                  : result.rrn,
              };
            }
          } catch {
            // Preserve original API result
          }
        }

        setLastTxnResult(result);
        setStatusHint(`Status: ${result.status}`);

        if (isSuccessAepsStatus(result.status)) {
          setPhase('success');
        } else {
          setErrorMessage(
            result.message || `Transaction ${result.status || 'FAILED'}`,
          );
          setPhase('failed');
        }
      } catch (error) {
        if (error instanceof AepsApiError && error.referenceExpired) {
          setMerchantReferenceKey('');
          await aepsLocalCache.clearMerchantReferenceKey();
          setErrorMessage(error.message);
          setPhase('failed');
          return;
        }
        const message =
          error instanceof Error ? error.message : 'Transaction failed';
        setLastTxnResult({
          service: activeService,
          status: 'FAILED',
          finalOutcome: 'FAILED',
          settlementReason: message,
          externalRef: '',
          amount: Number(amount || 0),
          balance: NaN,
          rrn: '',
          transactionId: '',
          message,
          miniStatement: [],
          raw: {},
        });
        if (isCashFlow) {
          setSteps(
            buildCashProcessingSteps(
              activeService as 'cash_deposit' | 'cash_withdrawal',
              'bank',
              { failed: true, failedStep: 'bank' },
            ),
          );
        }
        setErrorMessage(message);
        setPhase('failed');
      }
    };

    void run();
  }, [
    aadhaarNumber,
    activeService,
    amount,
    applyCashProgress,
    customerMobile,
    lastPidData,
    navigation,
    selectedBankIin,
    setExternalRef,
    setLastTxnResult,
    setMerchantReferenceKey,
  ]);

  const goToResult = useCallback(() => {
    navigation.replace('AepsSuccess');
  }, [navigation]);

  const onRetry = useCallback(() => {
    if (
      errorMessage?.toLowerCase().includes('reference') ||
      errorMessage?.toLowerCase().includes('merchant login')
    ) {
      navigation.navigate('SelectDevice');
      return;
    }
    navigation.goBack();
  }, [errorMessage, navigation]);

  const onHome = useCallback(() => {
    navigation.navigate('AepsDashboard');
  }, [navigation]);

  return (
    <TransactionProcessingUI
      service={uiService}
      phase={phase}
      statusHint={statusHint}
      steps={steps}
      errorMessage={errorMessage}
      onRetry={onRetry}
      onHome={onHome}
      onSuccessComplete={goToResult}
    />
  );
};

export const AepsProcessingScreen = memo(AepsProcessingScreenComponent);
