import React, { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { ProfileSectionCard } from '@/modules/profile/components/ProfileCards/ProfileSectionCard';

export type SecurityActionId =
  | 'change-password'
  | 'change-mpin'
  | 'manage-biometric'
  | 'manage-devices';

interface SecurityCardProps {
  onAction: (id: SecurityActionId) => void;
}

const ACTIONS: Array<{
  id: SecurityActionId;
  title: string;
  subtitle: string;
  icon: string;
}> = [
  {
    id: 'change-password',
    title: 'Change Password',
    subtitle: 'Update your login password',
    icon: 'lock-reset',
  },
  {
    id: 'change-mpin',
    title: 'Change MPIN',
    subtitle: 'Update transaction MPIN',
    icon: 'numeric',
  },
  {
    id: 'manage-biometric',
    title: 'Manage Biometric',
    subtitle: 'Complete or review biometric KYC',
    icon: 'fingerprint',
  },
  {
    id: 'manage-devices',
    title: 'Manage Login Devices',
    subtitle: 'Review trusted devices',
    icon: 'cellphone-link',
  },
];

const SecurityCardComponent = ({ onAction }: SecurityCardProps) => {
  const press = useCallback(
    (id: SecurityActionId) => () => onAction(id),
    [onAction],
  );

  return (
    <ProfileSectionCard title="Security" icon="shield-lock-outline" accent="#EF4444">
      {ACTIONS.map((action, index) => (
        <Pressable
          key={action.id}
          onPress={press(action.id)}
          style={({ pressed }) => [
            styles.row,
            index === ACTIONS.length - 1 && styles.rowLast,
            pressed && styles.pressed,
          ]}>
          <View style={styles.iconWrap}>
            <MaterialCommunityIcons
              name={action.icon as 'lock'}
              size={18}
              color={Colors.primary}
            />
          </View>
          <View style={styles.copy}>
            <Text style={styles.title}>{action.title}</Text>
            <Text style={styles.subtitle}>{action.subtitle}</Text>
          </View>
          <MaterialCommunityIcons
            name="chevron-right"
            size={22}
            color={Colors.body}
          />
        </Pressable>
      ))}
    </ProfileSectionCard>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowLast: { borderBottomWidth: 0, paddingBottom: 0 },
  pressed: { opacity: 0.75 },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: Colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  copy: { flex: 1 },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
});

export const SecurityCard = memo(SecurityCardComponent);
