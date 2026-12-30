import React, { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { InfoCard } from '@/components/profile/InfoCard';
import type { ProfileInfoRowData } from '@/components/profile/InfoRow';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface SecuritySectionProps {
  biometricStatus: string;
  lastLogin: string;
  lastLoginIp: string;
  theme: ProfileUiTheme;
  mpinCreated?: boolean;
  onChangePassword: () => void;
  onManageBiometric: () => void;
  onChangeMpin?: () => void;
  onCreateMpin?: () => void;
  onForgotMpin?: () => void;
}

const SecuritySectionComponent = ({
  biometricStatus,
  lastLogin,
  lastLoginIp,
  theme,
  mpinCreated = false,
  onChangePassword,
  onManageBiometric,
  onChangeMpin,
  onCreateMpin,
  onForgotMpin,
}: SecuritySectionProps) => {
  const rows = useMemo<ProfileInfoRowData[]>(
    () => [
      {
        id: 'mpin',
        icon: 'shield-key-outline',
        label: 'MPIN Status',
        value: mpinCreated ? 'Created' : 'Not created',
      },
      {
        id: 'bio',
        icon: 'fingerprint',
        label: 'Biometric Status',
        value: biometricStatus || '—',
      },
      {
        id: 'devices',
        icon: 'cellphone-link',
        label: 'Login Devices',
        value: 'Managed from security settings',
      },
      {
        id: 'login',
        icon: 'login',
        label: 'Last Login',
        value: lastLogin || '—',
      },
      {
        id: 'ip',
        icon: 'ip-network',
        label: 'Last Login IP',
        value: lastLoginIp || '—',
        copyable: true,
      },
    ],
    [biometricStatus, lastLogin, lastLoginIp, mpinCreated],
  );

  return (
    <View>
      <InfoCard
        title="Security"
        subtitle="Password, MPIN, biometric & login activity"
        rows={rows}
        theme={theme}
      />
      <View
        style={[
          styles.actions,
          Shadow.soft,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}>
        <Pressable
          onPress={onChangePassword}
          style={[styles.btn, { backgroundColor: theme.muted }]}>
          <MaterialCommunityIcons
            name="lock-reset"
            size={18}
            color={theme.primary}
          />
          <Text style={[styles.btnText, { color: theme.heading }]}>
            Change Password
          </Text>
        </Pressable>
        {mpinCreated ? (
          <>
            <Pressable
              onPress={onChangeMpin}
              style={[styles.btn, { backgroundColor: theme.muted }]}>
              <MaterialCommunityIcons
                name="shield-key-outline"
                size={18}
                color={theme.primary}
              />
              <Text style={[styles.btnText, { color: theme.heading }]}>
                Change MPIN
              </Text>
            </Pressable>
            {onForgotMpin ? (
              <Pressable
                onPress={onForgotMpin}
                style={[styles.btn, { backgroundColor: theme.muted }]}>
                <MaterialCommunityIcons
                  name="lock-question"
                  size={18}
                  color={theme.primary}
                />
                <Text style={[styles.btnText, { color: theme.heading }]}>
                  Forgot MPIN
                </Text>
              </Pressable>
            ) : null}
          </>
        ) : (
          <Pressable
            onPress={onCreateMpin}
            style={[styles.btn, { backgroundColor: theme.muted }]}>
            <MaterialCommunityIcons
              name="shield-lock-outline"
              size={18}
              color={theme.primary}
            />
            <Text style={[styles.btnText, { color: theme.heading }]}>
              Create MPIN
            </Text>
          </Pressable>
        )}
        <Pressable
          onPress={onManageBiometric}
          style={[styles.btn, { backgroundColor: theme.muted }]}>
          <MaterialCommunityIcons
            name="fingerprint"
            size={18}
            color={theme.primary}
          />
          <Text style={[styles.btnText, { color: theme.heading }]}>
            Manage Biometric
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  actions: {
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.md,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  btn: {
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  btnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
  },
});

export const SecuritySection = memo(SecuritySectionComponent);
