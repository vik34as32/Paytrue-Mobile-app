import React, { memo } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { GradientButton } from '@/modules/dmt/components/GradientButton';

export interface MpinAccountLockedDialogProps {
  visible: boolean;
  onGoToDashboard: () => void;
  onClose: () => void;
}

/**
 * Full-screen lock dialog shown when Verify MPIN returns HTTP 403.
 */
const MpinAccountLockedDialogComponent = ({
  visible,
  onGoToDashboard,
  onClose,
}: MpinAccountLockedDialogProps) => (
  <Modal
    visible={visible}
    animationType="fade"
    transparent
    statusBarTranslucent
    onRequestClose={onClose}>
    <View style={styles.root}>
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons
            name="lock-alert-outline"
            size={40}
            color={Colors.danger}
          />
        </View>
        <Text style={styles.title}>Account Locked</Text>
        <Text style={styles.message}>
          Your account has been temporarily locked due to multiple incorrect
          MPIN attempts.
        </Text>
        <Text style={styles.blockedLabel}>You cannot use</Text>
        <View style={styles.bulletList}>
          <Text style={styles.bullet}>• DMT</Text>
          <Text style={styles.bullet}>• AEPS</Text>
          <Text style={styles.bullet}>• UPI ATM</Text>
        </View>
        <Text style={styles.duration}>for the next 1 hour.</Text>

        <GradientButton title="Go To Dashboard" onPress={onGoToDashboard} />
        <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={8}>
          <Text style={styles.closeText}>Close</Text>
        </Pressable>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
    ...Shadow.soft,
  },
  iconWrap: {
    alignSelf: 'center',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.heading,
    textAlign: 'center',
  },
  message: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    textAlign: 'center',
    lineHeight: 22,
  },
  blockedLabel: {
    marginTop: Spacing.lg,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
    textAlign: 'center',
  },
  bulletList: {
    marginTop: Spacing.sm,
    alignItems: 'center',
    gap: 4,
  },
  bullet: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  duration: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.xl,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    textAlign: 'center',
  },
  closeBtn: {
    marginTop: Spacing.md,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  closeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.body,
  },
});

export const MpinAccountLockedDialog = memo(MpinAccountLockedDialogComponent);
