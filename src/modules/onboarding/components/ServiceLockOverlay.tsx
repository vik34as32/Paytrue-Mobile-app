import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface ServiceLockOverlayProps {
  message?: string;
}

const ServiceLockOverlayComponent = ({
  message = 'Complete MPIN and Biometric Verification to use this service.',
}: ServiceLockOverlayProps) => (
  <View style={styles.overlay} pointerEvents="none">
    <View style={styles.pill}>
      <MaterialCommunityIcons name="lock" size={14} color={Colors.white} />
      <Text style={styles.text} numberOfLines={2}>
        {message}
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(148,163,184,0.35)',
    borderRadius: Radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(30,41,59,0.88)',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    maxWidth: '100%',
  },
  text: {
    flexShrink: 1,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.white,
  },
});

export const ServiceLockOverlay = memo(ServiceLockOverlayComponent);
