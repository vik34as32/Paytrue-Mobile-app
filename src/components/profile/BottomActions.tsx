import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/common/Button';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Spacing } from '@/constants/spacing';

interface BottomActionsProps {
  theme: ProfileUiTheme;
  bottomInset: number;
  onEdit: () => void;
  onDownloadKyc: () => void;
  onShare: () => void;
}

const BottomActionsComponent = ({
  theme,
  bottomInset,
  onEdit,
  onDownloadKyc,
  onShare,
}: BottomActionsProps) => (
  <View
    style={[
      styles.root,
      {
        paddingBottom: bottomInset + Spacing.md,
        backgroundColor: theme.surface,
        borderTopColor: theme.border,
      },
    ]}>
    <Button title="Edit Profile" onPress={onEdit} showArrow={false} style={styles.primary} />
    <View style={styles.row}>
      <Button
        title="Download KYC"
        onPress={onDownloadKyc}
        showArrow={false}
        style={styles.secondary}
      />
      <Button
        title="Share Profile"
        onPress={onShare}
        showArrow={false}
        style={styles.secondary}
      />
    </View>
  </View>
);

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  primary: { borderRadius: 16, marginBottom: Spacing.sm },
  row: { flexDirection: 'row', gap: Spacing.sm },
  secondary: { flex: 1, borderRadius: 16 },
});

export const BottomActions = memo(BottomActionsComponent);
