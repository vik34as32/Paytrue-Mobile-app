import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { BiometricDevice } from '@/modules/aeps/types';

interface DeviceCardProps {
  device: BiometricDevice;
  selected: boolean;
  onPress: () => void;
}

const DeviceCardComponent = ({ device, selected, onPress }: DeviceCardProps) => (
  <Pressable
    onPress={onPress}
    style={[styles.card, selected && { borderColor: device.accent }]}>
    <View style={styles.topRow}>
      <Text style={styles.name}>{device.name}</Text>
      <View
        style={[
          styles.radio,
          selected && { backgroundColor: device.accent, borderColor: device.accent },
        ]}>
        {selected ? (
          <MaterialCommunityIcons name="check" size={14} color={Colors.white} />
        ) : null}
      </View>
    </View>

    <LinearGradient
      colors={[`${device.accent}22`, `${device.accent}08`]}
      style={styles.preview}>
      <View style={[styles.deviceBody, { borderColor: device.accent }]}>
        <MaterialCommunityIcons
          name="fingerprint"
          size={36}
          color={device.accent}
        />
      </View>
      <Text style={[styles.service, { color: device.accentDark }]}>
        {device.serviceName}
      </Text>
    </LinearGradient>
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    letterSpacing: 0.6,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  preview: {
    borderRadius: Radius.md,
    paddingVertical: Spacing.xl,
    alignItems: 'center',
  },
  deviceBody: {
    width: 88,
    height: 88,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  service: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
  },
});

export const DeviceCard = memo(DeviceCardComponent);
