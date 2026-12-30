import React, {
  forwardRef,
  memo,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import ViewShot, { type ViewShotRef } from 'react-native-view-shot';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { ReceiptCard } from '@/components/ReceiptCard/ReceiptCard';
import { Button } from '@/components/common/Button';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import {
  captureReceiptImage,
  shareReceiptImage,
} from '@/services/shareReceipt';
import type { ReceiptData } from '@/types/receipt';
import {
  RECEIPT_CAPTURE_HEIGHT,
  RECEIPT_CAPTURE_WIDTH,
} from '@/types/receipt';

export interface ShareableReceiptHandle {
  share: () => Promise<void>;
  capture: () => Promise<string>;
}

interface ShareableReceiptProps {
  data: ReceiptData;
  /** Show animated Share Receipt CTA */
  showShareButton?: boolean;
  shareButtonTitle?: string;
  onShared?: () => void;
  onError?: (message: string) => void;
}

const ShareableReceiptInner = forwardRef<
  ShareableReceiptHandle,
  ShareableReceiptProps
>(function ShareableReceiptInner(
  {
    data,
    showShareButton = true,
    shareButtonTitle = 'Share Receipt',
    onShared,
    onError,
  },
  ref,
) {
  const shotRef = useRef<ViewShotRef>(null);
  const [busy, setBusy] = useState(false);
  const pulse = useSharedValue(1);

  const runShare = useCallback(async () => {
    if (busy) {
      return;
    }
    setBusy(true);
    pulse.value = withSequence(
      withTiming(0.96, { duration: 90 }),
      withSpring(1, { damping: 12, stiffness: 220 }),
    );
    try {
      await shareReceiptImage(shotRef, {
        fileName: `PayTrue-${data.serviceType || 'Receipt'}-${
          data.referenceId || data.transactionId || Date.now()
        }`,
        captureWidth: RECEIPT_CAPTURE_WIDTH,
        captureHeight: RECEIPT_CAPTURE_HEIGHT,
      });
      onShared?.();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to share receipt';
      if (!/user did not share|User did not share/i.test(message)) {
        onError?.(message);
        showToast(message, 'error');
      }
    } finally {
      setBusy(false);
    }
  }, [busy, data.referenceId, data.serviceType, data.transactionId, onError, onShared, pulse]);

  const runCapture = useCallback(async () => {
    return captureReceiptImage(shotRef, {
      captureWidth: RECEIPT_CAPTURE_WIDTH,
      captureHeight: RECEIPT_CAPTURE_HEIGHT,
    });
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      share: runShare,
      capture: runCapture,
    }),
    [runCapture, runShare],
  );

  const buttonAnim = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <View>
      {/* Off-screen high-res receipt for PNG capture */}
      <View style={styles.hiddenHost} pointerEvents="none">
        <ViewShot
          ref={shotRef}
          options={{
            format: 'png',
            quality: 1,
            result: 'tmpfile',
            width: RECEIPT_CAPTURE_WIDTH,
            height: RECEIPT_CAPTURE_HEIGHT,
          }}
          style={styles.shot}>
          <ReceiptCard data={data} width={360} />
        </ViewShot>
      </View>

      {showShareButton ? (
        <Animated.View style={buttonAnim}>
          <Button
            title={busy ? 'Preparing…' : shareButtonTitle}
            loading={busy}
            disabled={busy}
            onPress={() => {
              void runShare();
            }}
            showArrow
            gradientColors={[Colors.primary, Colors.secondary]}
          />
          {busy ? (
            <ActivityIndicator
              color={Colors.primary}
              style={styles.spinner}
            />
          ) : null}
        </Animated.View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  hiddenHost: {
    position: 'absolute',
    left: -4000,
    top: 0,
    opacity: 0,
  },
  shot: {
    backgroundColor: '#F3F4F6',
  },
  spinner: {
    marginTop: Spacing.sm,
  },
});

export const ShareableReceipt = memo(ShareableReceiptInner);
export default ShareableReceipt;
