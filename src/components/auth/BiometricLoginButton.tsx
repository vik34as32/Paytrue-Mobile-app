import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface BiometricLoginButtonProps {
  onPress?: () => void;
  disabled?: boolean;
}

const BiometricLoginButtonComponent = ({
  onPress,
  disabled,
}: BiometricLoginButtonProps) => (
  <Pressable
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [
      styles.card,
      pressed && styles.pressed,
      disabled && styles.disabled,
    ]}>
    <View style={styles.iconWrap}>
      <MaterialCommunityIcons
        name="fingerprint"
        size={22}
        color={Colors.authBlue}
      />
    </View>
    <View style={styles.copy}>
      <Text style={styles.title}>Login with Biometrics</Text>
      <Text style={styles.subtitle}>Use fingerprint to login</Text>
    </View>
    <Icon name="chevron-forward" size={18} color={Colors.authMuted} />
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    ...Shadow.soft,
  },
  pressed: {
    opacity: 0.92,
  },
  disabled: {
    opacity: 0.6,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#EAF2FF',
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
  subtitle: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
});

export const BiometricLoginButton = memo(BiometricLoginButtonComponent);
