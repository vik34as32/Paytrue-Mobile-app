import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { FontFamily } from '@/constants/typography';
import { Radius, Spacing } from '@/constants/spacing';
import { DETAIL_COLORS } from '@/modules/dmt/components/transactionDetail/detailHelpers';

interface ActionButtonsProps {
  onDownload: () => void;
  onShare: () => void;
  onNeedHelp: () => void;
  onComplaint: () => void;
  onRepeat: () => void;
  downloading?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ActionButtonProps {
  title: string;
  icon: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
}

const ActionButton = memo(
  ({ title, icon, onPress, variant = 'secondary', loading }: ActionButtonProps) => {
    const scale = useSharedValue(1);
    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    const isPrimary = variant === 'primary';
    const isGhost = variant === 'ghost';

    return (
      <AnimatedPressable
        onPress={onPress}
        disabled={loading}
        onPressIn={() => {
          scale.value = withSpring(0.97, { damping: 16, stiffness: 260 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 16, stiffness: 260 });
        }}
        style={[
          styles.button,
          isPrimary && styles.primaryBtn,
          isGhost && styles.ghostBtn,
          !isPrimary && !isGhost && styles.secondaryBtn,
          animatedStyle,
        ]}>
        <MaterialCommunityIcons
          name={icon as 'share-variant'}
          size={20}
          color={
            isPrimary
              ? DETAIL_COLORS.card
              : isGhost
                ? DETAIL_COLORS.secondary
                : DETAIL_COLORS.primary
          }
        />
        <Text
          style={[
            styles.buttonText,
            isPrimary && styles.primaryText,
            isGhost && styles.ghostText,
          ]}>
          {loading ? 'Please wait…' : title}
        </Text>
      </AnimatedPressable>
    );
  },
);

const ActionButtonsComponent = ({
  onDownload,
  onShare,
  onNeedHelp,
  onComplaint,
  onRepeat,
  downloading,
}: ActionButtonsProps) => (
  <View style={styles.wrap}>
    <ActionButton
      title="Download Receipt"
      icon="download"
      variant="primary"
      onPress={onDownload}
      loading={downloading}
    />
    <ActionButton
      title="Share Receipt"
      icon="share-variant"
      onPress={onShare}
    />
    <ActionButton
      title="Need Help"
      icon="help-circle-outline"
      onPress={onNeedHelp}
    />
    <ActionButton
      title="Raise Complaint"
      icon="alert-circle-outline"
      onPress={onComplaint}
    />
    <ActionButton
      title="Repeat Transfer"
      icon="repeat"
      variant="ghost"
      onPress={onRepeat}
    />
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.md,
    paddingBottom: Spacing['2xl'],
  },
  button: {
    minHeight: 56,
    borderRadius: Radius['2xl'],
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  primaryBtn: {
    backgroundColor: DETAIL_COLORS.primary,
  },
  secondaryBtn: {
    backgroundColor: DETAIL_COLORS.card,
    borderWidth: 1.5,
    borderColor: '#FED7AA',
  },
  ghostBtn: {
    backgroundColor: 'transparent',
  },
  buttonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: DETAIL_COLORS.primary,
  },
  primaryText: {
    color: DETAIL_COLORS.card,
  },
  ghostText: {
    color: DETAIL_COLORS.secondary,
  },
});

export const ActionButtons = memo(ActionButtonsComponent);
