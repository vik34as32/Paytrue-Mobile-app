import React, { memo, useEffect } from 'react';
import { BackHandler, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { AnimatedCircle } from '@/components/TransactionProcessing/AnimatedCircle';
import { FailureAnimation } from '@/components/TransactionProcessing/FailureAnimation';
import { MoneyFlow } from '@/components/TransactionProcessing/MoneyFlow';
import { ProcessingSteps } from '@/components/TransactionProcessing/ProcessingSteps';
import { SERVICE_PROCESSING_CONFIG } from '@/components/TransactionProcessing/serviceConfig';
import { StatusText } from '@/components/TransactionProcessing/StatusText';
import { SuccessAnimation } from '@/components/TransactionProcessing/SuccessAnimation';
import type { TransactionProcessingProps } from '@/components/TransactionProcessing/types';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

const SUCCESS_NAV_DELAY_MS = 2000;

/**
 * Premium full-screen transaction processing UI.
 * Reusable for DMT / AEPS services. Parent owns API lifecycle.
 */
const ProcessingScreenComponent = ({
  service,
  title = 'Processing Your Transaction',
  subtitle = 'Please do not close the app.\nYour transaction is being processed securely.',
  phase = 'processing',
  statusHint,
  steps,
  errorMessage,
  onRetry,
  onHome,
  onSuccessComplete,
}: TransactionProcessingProps) => {
  const insets = useSafeAreaInsets();
  const config = SERVICE_PROCESSING_CONFIG[service];
  const isProcessing = phase === 'processing';
  const hasSteps = Boolean(steps?.length);

  // Block hardware back while processing (and until parent navigates away)
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (phase === 'failed') {
        if (onHome) {
          onHome();
          return true;
        }
        if (onRetry) {
          onRetry();
          return true;
        }
      }
      return true;
    });
    return () => sub.remove();
  }, [onHome, onRetry, phase]);

  // Auto-continue after success presentation (not a fake API wait)
  useEffect(() => {
    if (phase !== 'success' || !onSuccessComplete) {
      return;
    }
    const timer = setTimeout(() => {
      onSuccessComplete();
    }, SUCCESS_NAV_DELAY_MS);
    return () => clearTimeout(timer);
  }, [onSuccessComplete, phase]);

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#122650', '#0B1B3A', '#061022']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.atmosphereTop} />
      <View style={styles.atmosphereBottom} />

      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + Spacing['3xl'],
            paddingBottom: Math.max(insets.bottom, Spacing.xl) + Spacing.lg,
          },
        ]}>
        {phase === 'success' ? (
          <View style={styles.centerStage}>
            <SuccessAnimation />
          </View>
        ) : phase === 'failed' ? (
          <View style={styles.centerStage}>
            <FailureAnimation
              message={errorMessage}
              onRetry={onRetry}
              onHome={onHome}
            />
          </View>
        ) : (
          <>
            <View style={styles.header}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>

            <View style={styles.center}>
              <AnimatedCircle active={isProcessing} />
              <StatusText
                messages={config.statusMessages}
                hint={statusHint}
                paused={!isProcessing}
              />
              {hasSteps && steps ? <ProcessingSteps steps={steps} /> : null}
            </View>

            {!hasSteps ? (
              <View style={styles.footer}>
                <View style={styles.glass}>
                  <MoneyFlow
                    left={config.left}
                    right={config.right}
                    label={config.flowLabel}
                    hint={config.flowHint}
                    variant={config.variant}
                    active={isProcessing}
                  />
                </View>
              </View>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.aepsNavy,
  },
  atmosphereTop: {
    position: 'absolute',
    top: -80,
    alignSelf: 'center',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(37,99,235,0.22)',
  },
  atmosphereBottom: {
    position: 'absolute',
    bottom: -60,
    alignSelf: 'center',
    width: 320,
    height: 220,
    borderRadius: 160,
    backgroundColor: 'rgba(247,95,12,0.08)',
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  header: {
    alignItems: 'center',
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['3xl'],
    color: Colors.white,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    lineHeight: 22,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    width: '100%',
  },
  glass: {
    borderRadius: 24,
    paddingVertical: Spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
});

export const TransactionProcessingScreen = memo(ProcessingScreenComponent);

/** Alias matching the requested `<ProcessingScreen service="DMT" />` API. */
export const ProcessingScreen = TransactionProcessingScreen;
