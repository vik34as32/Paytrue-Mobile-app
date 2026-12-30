import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface LockedServiceCardProps {
  title?: string;
  message?: string;
  onPressLocked?: () => void;
}

const LockedServiceCardComponent = ({
  title = 'Service Locked',
  message = 'Complete MPIN and Biometric Verification to use this service.',
  onPressLocked,
}: LockedServiceCardProps) => (
  <Pressable
    style={styles.card}
    onPress={onPressLocked}
    disabled={!onPressLocked}
    accessibilityState={{ disabled: true }}>
    <View style={styles.iconWrap}>
      <MaterialCommunityIcons name="lock" size={22} color={Colors.body} />
    </View>
    <View style={styles.copy}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    borderRadius: Radius.card,
    backgroundColor: '#E5E7EB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    ...Shadow.soft,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  copy: {
    flex: 1,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  message: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 18,
  },
});

export const LockedServiceCard = memo(LockedServiceCardComponent);
