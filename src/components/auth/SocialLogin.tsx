import React, { memo } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { Card } from '@/components/common/Card';
import { Divider } from '@/components/common/Divider';
import { Colors } from '@/constants/colors';
import { Layout, Radius, Shadow, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';
import type { SocialLoginMethod, SocialLoginOption } from '@/types/auth';

interface SocialLoginProps {
  onSelect: (method: SocialLoginMethod) => void;
  disabled?: boolean;
}

const OPTIONS: SocialLoginOption[] = [
  {
    id: 'mpin',
    label: 'MPIN',
    icon: 'dialpad',
    iconFamily: 'MaterialCommunityIcons',
    color: Colors.primary,
    backgroundColor: Colors.softBlue,
  },
  {
    id: 'biometric',
    label: 'Biometric',
    icon: 'fingerprint',
    iconFamily: 'MaterialCommunityIcons',
    color: Colors.success,
    backgroundColor: Colors.secureBg,
  },
  {
    id: 'google',
    label: 'Google',
    icon: 'google',
    iconFamily: 'FontAwesome',
    color: '#EA4335',
    backgroundColor: '#FEF2F2',
  },
  {
    id: 'faceid',
    label: 'Face ID',
    icon: 'scan-outline',
    iconFamily: 'Ionicons',
    color: Colors.secondary,
    backgroundColor: '#EEF2FF',
  },
];

const renderIcon = (option: SocialLoginOption) => {
  const size = Layout.iconLg;
  if (option.iconFamily === 'MaterialCommunityIcons') {
    return (
      <MaterialCommunityIcons name={option.icon} size={size} color={option.color} />
    );
  }
  if (option.iconFamily === 'FontAwesome') {
    return <FontAwesome name={option.icon} size={size} color={option.color} />;
  }
  return <Icon name={option.icon} size={size} color={option.color} />;
};

const SocialLoginComponent = ({ onSelect, disabled }: SocialLoginProps) => {
  const { width } = useWindowDimensions();
  const horizontalPadding = Layout.screenPadding * 2 + Spacing['2xl'] * 2;
  const gap = Spacing.sm;
  const cardWidth = (width - horizontalPadding - gap * 3) / 4;

  return (
    <View>
      <Divider />
      <View style={styles.row}>
        {OPTIONS.map(option => (
          <Card
            key={option.id}
            padded={false}
            disabled={disabled}
            onPress={() => onSelect(option.id)}
            style={[styles.card, { width: cardWidth }]}>
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: option.backgroundColor },
              ]}>
              {renderIcon(option)}
            </View>
            <Text style={styles.label} numberOfLines={1}>
              {option.label}
            </Text>
          </Card>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  card: {
    height: Layout.socialCardHeight,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    ...Shadow.soft,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  label: {
    ...Typography.caption,
    color: Colors.heading,
  },
});

export const SocialLogin = memo(SocialLoginComponent);
