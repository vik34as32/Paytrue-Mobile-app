import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily } from '@/constants/typography';

const ITEMS = [
  { icon: 'shield-checkmark-outline', label: 'Bank-Grade\nSecurity' },
  { icon: 'flash-outline', label: 'Fast & Reliable\nServices' },
  { icon: 'stats-chart-outline', label: 'All-in-One\nPlatform' },
] as const;

const LoginTrustRowComponent = () => (
  <View style={styles.wrap}>
    <View style={styles.dividerRow}>
      <View style={styles.line} />
      <Text style={styles.caption}>Trusted by Thousands of Businesses</Text>
      <View style={styles.line} />
    </View>
    <View style={styles.chips}>
      {ITEMS.map(item => (
        <View key={item.label} style={styles.chip}>
          <View style={styles.iconWrap}>
            <Icon name={item.icon} size={14} color={Colors.authBlue} />
          </View>
          <Text style={styles.chipLabel}>{item.label}</Text>
        </View>
      ))}
    </View>
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    marginTop: Spacing.xl,
    paddingHorizontal: 4,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#CBD5E1',
  },
  caption: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: '#94A3B8',
  },
  chips: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  chip: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.md,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8EEF8',
    ...Shadow.soft,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EEF4FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  chipLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    lineHeight: 13,
    color: '#334155',
    textAlign: 'center',
  },
});

export const LoginTrustRow = memo(LoginTrustRowComponent);
