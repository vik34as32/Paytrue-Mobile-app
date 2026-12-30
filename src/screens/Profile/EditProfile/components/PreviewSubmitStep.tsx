import React, { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { ProfileEditSchema } from '@/screens/Profile/EditProfile/validation/profile.schema';

interface PreviewSubmitStepProps {
  theme: ProfileUiTheme;
  values: ProfileEditSchema;
  onEditStep: (index: number) => void;
}

const PreviewSubmitStepComponent = ({
  theme,
  values,
  onEditStep,
}: PreviewSubmitStepProps) => (
  <View>
    <PreviewCard
      theme={theme}
      title="Personal Details"
      icon="account-circle-outline"
      onEdit={() => onEditStep(0)}
      rows={[
        { label: 'First Name', value: values.firstName },
        { label: 'Last Name', value: values.lastName },
        { label: 'Email', value: values.email },
        { label: 'Alternate Mobile', value: values.alternateMobile || '—' },
        {
          label: 'Profile Photo',
          value: values.profileImageUri ? 'Attached' : 'Not set',
        },
      ]}
    />
    <PreviewCard
      theme={theme}
      title="Outlet Information"
      icon="storefront-outline"
      onEdit={() => onEditStep(1)}
      rows={[
        { label: 'Outlet Name', value: values.businessName },
        { label: 'GST', value: values.gst || '—' },
        { label: 'Address', value: values.businessAddress },
        { label: 'City', value: values.city },
        { label: 'District', value: values.district },
        { label: 'State', value: values.state },
        { label: 'Village', value: values.village || '—' },
        { label: 'Pincode', value: values.pincode },
      ]}
    />
    <PreviewCard
      theme={theme}
      title="KYC"
      icon="shield-account-outline"
      onEdit={() => onEditStep(2)}
      rows={[
        { label: 'PAN', value: values.pan || '—' },
        { label: 'Aadhaar', value: values.aadhaar || '—' },
        {
          label: 'Owner Photo',
          value: values.ownerPhotoUri ? 'Attached' : 'Not set',
        },
      ]}
    />
    <PreviewCard
      theme={theme}
      title="Bank Details"
      icon="bank-outline"
      onEdit={() => onEditStep(3)}
      rows={[
        {
          label: 'Passbook',
          value: values.passbookUri ? 'Attached' : 'Not set',
        },
        {
          label: 'Cancelled Cheque',
          value: values.cancelledChequeUri ? 'Attached' : 'Not set',
        },
      ]}
    />
  </View>
);

const PreviewCard = ({
  theme,
  title,
  icon,
  rows,
  onEdit,
}: {
  theme: ProfileUiTheme;
  title: string;
  icon: string;
  rows: Array<{ label: string; value: string }>;
  onEdit: () => void;
}) => {
  const [expanded, setExpanded] = useState(true);
  return (
    <View
      style={[
        styles.card,
        Shadow.soft,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}>
      <Pressable style={styles.head} onPress={() => setExpanded(v => !v)}>
        <View style={[styles.icon, { backgroundColor: theme.successBg }]}>
          <MaterialCommunityIcons
            name="check-circle"
            size={18}
            color={theme.success}
          />
        </View>
        <View style={styles.headCopy}>
          <Text style={[styles.title, { color: theme.heading }]}>{title}</Text>
          <Text style={[styles.meta, { color: theme.body }]}>
            {expanded ? 'Tap to collapse' : 'Tap to expand'}
          </Text>
        </View>
        <Pressable onPress={onEdit} hitSlop={10} style={styles.editBtn}>
          <MaterialCommunityIcons
            name="pencil"
            size={16}
            color={theme.primary}
          />
          <Text style={[styles.editText, { color: theme.primary }]}>Edit</Text>
        </Pressable>
      </Pressable>
      {expanded
        ? rows.map(row => (
            <View key={row.label} style={styles.row}>
              <Text style={[styles.label, { color: theme.body }]}>
                {row.label}
              </Text>
              <Text style={[styles.value, { color: theme.heading }]}>
                {row.value}
              </Text>
            </View>
          ))
        : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  headCopy: { flex: 1 },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
  },
  meta: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
  },
  value: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
  },
});

export const PreviewSubmitStep = memo(PreviewSubmitStepComponent);
