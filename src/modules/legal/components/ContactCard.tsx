import React, { memo, useCallback } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '@/components/common/AppToast';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { LEGAL_CONTACT } from '@/modules/legal/constants/contact';
import type { LegalTheme } from '@/modules/legal/hooks/useLegalTheme';

interface ContactCardProps {
  theme: LegalTheme;
}

const openLink = async (url: string, fallback: string) => {
  try {
    const can = await Linking.canOpenURL(url);
    if (!can) {
      showToast(fallback, 'info');
      return;
    }
    await Linking.openURL(url);
  } catch {
    showToast(fallback, 'info');
  }
};

const ContactCardComponent = ({ theme }: ContactCardProps) => {
  const onWebsite = useCallback(() => {
    void openLink(LEGAL_CONTACT.website, 'Unable to open website');
  }, []);

  const onEmail = useCallback(() => {
    void openLink(`mailto:${LEGAL_CONTACT.email}`, 'Unable to open email');
  }, []);

  const onPhone = useCallback(() => {
    void openLink(`tel:${LEGAL_CONTACT.phone}`, 'Unable to place call');
  }, []);

  return (
    <View
      style={[
        styles.card,
        Shadow.soft,
        {
          backgroundColor: theme.surfaceElevated,
          borderColor: theme.border,
        },
      ]}
      accessibilityRole="summary"
      accessibilityLabel="Company contact information">
      <View style={styles.brandRow}>
        <View style={[styles.logo, { backgroundColor: `${theme.primary}18` }]}>
          <MaterialCommunityIcons
            name="office-building-outline"
            size={22}
            color={theme.primary}
          />
        </View>
        <View style={styles.brandCopy}>
          <Text style={[styles.company, { color: theme.heading }]}>
            {LEGAL_CONTACT.company}
          </Text>
          <Text style={[styles.caption, { color: theme.body }]}>
            Registered entity for PayTrue
          </Text>
        </View>
      </View>

      <ContactRow
        icon="web"
        label="Website"
        value={LEGAL_CONTACT.websiteDisplay}
        theme={theme}
        onPress={onWebsite}
      />
      <ContactRow
        icon="email-outline"
        label="Email"
        value={LEGAL_CONTACT.email}
        theme={theme}
        onPress={onEmail}
      />
      <ContactRow
        icon="phone-outline"
        label="Phone"
        value={LEGAL_CONTACT.phoneDisplay}
        theme={theme}
        onPress={onPhone}
        last
      />
    </View>
  );
};

const ContactRow = ({
  icon,
  label,
  value,
  theme,
  onPress,
  last = false,
}: {
  icon: string;
  label: string;
  value: string;
  theme: LegalTheme;
  onPress: () => void;
  last?: boolean;
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="link"
    accessibilityLabel={`${label}: ${value}`}
    style={[
      styles.row,
      !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.border },
    ]}>
    <View style={[styles.rowIcon, { backgroundColor: theme.muted }]}>
      <MaterialCommunityIcons
        name={icon as 'web'}
        size={16}
        color={theme.primary}
      />
    </View>
    <View style={styles.rowCopy}>
      <Text style={[styles.rowLabel, { color: theme.body }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: theme.primary }]}>{value}</Text>
    </View>
    <MaterialCommunityIcons
      name="open-in-new"
      size={16}
      color={theme.body}
    />
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    borderWidth: 1,
    padding: Spacing.lg,
    marginTop: Spacing.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  brandCopy: { flex: 1 },
  company: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
  },
  caption: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  rowCopy: { flex: 1 },
  rowLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  rowValue: {
    marginTop: 2,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
  },
});

export const ContactCard = memo(ContactCardComponent);
