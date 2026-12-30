import React, { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

const securityIcon = require('../../assets/images/security-banner.png');

interface FooterInfoProps {
  onSignUp?: () => void;
  onHelp?: () => void;
  variant?: 'light' | 'dark';
}

const FooterInfoComponent = ({ variant = 'light' }: FooterInfoProps) => {
  const dark = variant === 'dark';

  return (
    <View style={[styles.container, dark && styles.containerDark]}>
      <View style={styles.row}>
        <View style={styles.left}>
          <Image
            source={securityIcon}
            style={styles.shield}
            resizeMode="contain"
          />
          <View style={styles.copy}>
            <Text style={[styles.title, dark && styles.titleDark]}>
              Your security is our priority
            </Text>
            <Text style={[styles.subtitle, dark && styles.subtitleDark]}>
              Bank-grade encryption & secure access
            </Text>
          </View>
        </View>

        <View style={[styles.pciBadge, dark && styles.pciBadgeDark]}>
          <Icon
            name="shield-checkmark"
            size={12}
            color={dark ? '#22C55E' : Colors.authBlue}
          />
          <View>
            <Text style={[styles.pciTitle, dark && styles.pciTitleDark]}>
              PCI DSS
            </Text>
            <Text style={[styles.pciSubtitle, dark && styles.pciSubtitleDark]}>
              COMPLIANT
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.authFooterBg,
    borderTopWidth: 1,
    borderTopColor: '#D7E4F7',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  containerDark: {
    backgroundColor: Colors.authNavy,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: Spacing.sm,
  },
  shield: {
    width: 34,
    height: 34,
    marginRight: Spacing.sm,
  },
  copy: {
    flex: 1,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  titleDark: {
    color: Colors.white,
  },
  subtitle: {
    marginTop: 1,
    fontFamily: FontFamily.regular,
    fontSize: 10,
    color: Colors.body,
  },
  subtitleDark: {
    color: 'rgba(214, 226, 248, 0.75)',
  },
  pciBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C9DBF5',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  pciBadgeDark: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(34, 197, 94, 0.45)',
  },
  pciTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 9,
    color: Colors.authBlue,
    letterSpacing: 0.3,
  },
  pciTitleDark: {
    color: '#4ADE80',
  },
  pciSubtitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 8,
    color: Colors.body,
    letterSpacing: 0.2,
  },
  pciSubtitleDark: {
    color: 'rgba(226, 236, 255, 0.8)',
  },
});

export const FooterInfo = memo(FooterInfoComponent);
