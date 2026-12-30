import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/common/Button';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Spacing } from '@/constants/spacing';

interface ProgressFooterProps {
  theme: ProfileUiTheme;
  bottomInset: number;
  isFirst: boolean;
  isLast: boolean;
  nextLabel?: string;
  nextLoading?: boolean;
  draftLoading?: boolean;
  onBack: () => void;
  onNext: () => void;
  onSaveDraft: () => void;
}

const ProgressFooterComponent = ({
  theme,
  bottomInset,
  isFirst,
  isLast,
  nextLabel,
  nextLoading,
  draftLoading,
  onBack,
  onNext,
  onSaveDraft,
}: ProgressFooterProps) => (
  <View
    style={[
      styles.root,
      {
        paddingBottom: bottomInset + Spacing.md,
        backgroundColor: theme.surface,
        borderTopColor: theme.border,
      },
    ]}>
    <View style={styles.row}>
      {!isFirst ? (
        <Button
          title="Back"
          onPress={onBack}
          showArrow={false}
          style={styles.half}
        />
      ) : (
        <Button
          title="Save Draft"
          onPress={onSaveDraft}
          loading={draftLoading}
          showArrow={false}
          style={styles.half}
        />
      )}
      <Button
        title={nextLabel || (isLast ? 'Update Profile' : 'Continue')}
        onPress={onNext}
        loading={nextLoading}
        showArrow={false}
        style={styles.half}
      />
    </View>
    {!isFirst && !isLast ? (
      <Button
        title="Save Draft"
        onPress={onSaveDraft}
        loading={draftLoading}
        showArrow={false}
        style={styles.draft}
      />
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  root: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  row: { flexDirection: 'row', gap: Spacing.sm },
  half: { flex: 1, borderRadius: 16 },
  draft: { marginTop: Spacing.sm, borderRadius: 16 },
});

export const ProgressFooter = memo(ProgressFooterComponent);
