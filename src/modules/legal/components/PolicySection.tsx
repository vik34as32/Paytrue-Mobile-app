import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize, LineHeight } from '@/constants/typography';
import type { LegalTheme } from '@/modules/legal/hooks/useLegalTheme';
import type { PolicySectionData } from '@/modules/legal/types/policy.types';

interface PolicySectionProps {
  section: PolicySectionData;
  accent: string;
  theme: LegalTheme;
}

/** Non-collapsible section renderer for static / print-like layouts. */
const PolicySectionComponent = ({
  section,
  accent,
  theme,
}: PolicySectionProps) => (
  <View
    style={[
      styles.card,
      { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
    ]}
    accessibilityRole="summary">
    <View style={styles.header}>
      <View style={[styles.iconWrap, { backgroundColor: `${accent}18` }]}>
        <MaterialCommunityIcons
          name={section.icon as 'information'}
          size={18}
          color={accent}
        />
      </View>
      <Text style={[styles.title, { color: theme.heading }]}>{section.title}</Text>
    </View>
    {section.content.map((paragraph, index) => (
      <Text
        key={`${section.id}-p-${index}`}
        style={[styles.paragraph, { color: theme.body }]}>
        {paragraph}
      </Text>
    ))}
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  title: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
  },
  paragraph: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    lineHeight: LineHeight.relaxed,
    marginBottom: Spacing.md,
  },
});

export const PolicySection = memo(PolicySectionComponent);
