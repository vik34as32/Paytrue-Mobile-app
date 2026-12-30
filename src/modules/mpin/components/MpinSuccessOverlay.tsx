import React, { memo, useEffect } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface MpinSuccessOverlayProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
}

/**
 * Lightweight success celebration (Reanimated) — no MPIN logged or stored.
 * Used when Lottie assets are not bundled.
 */
const MpinSuccessOverlayComponent = ({
  visible,
  title = 'MPIN Created',
  subtitle = 'Your transaction MPIN is ready',
}: MpinSuccessOverlayProps) => {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (!visible) {
      return;
    }
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 500, easing: Easing.inOut(Easing.ease) }),
      ),
      3,
      false,
    );
  }, [pulse, visible]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <Animated.View entering={FadeIn.duration(220)} style={styles.card}>
          <Animated.View entering={ZoomIn.duration(420)} style={[styles.iconWrap, ringStyle]}>
            <MaterialCommunityIcons
              name="shield-check"
              size={48}
              color={Colors.success}
            />
          </Animated.View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: Colors.white,
    borderRadius: 28,
    paddingVertical: Spacing['2xl'],
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    ...Shadow.soft,
  },
  iconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.secureBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.heading,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    textAlign: 'center',
  },
});

export const MpinSuccessOverlay = memo(MpinSuccessOverlayComponent);
