import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Controller, type Control, type FieldErrors } from 'react-hook-form';
import { Input } from '@/components/common/Input';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { RetailerProfileView } from '@/modules/profile/types/profileView.types';
import { LocationCard } from '@/screens/Profile/EditProfile/components/LocationCard';
import type { ProfileEditSchema } from '@/screens/Profile/EditProfile/validation/profile.schema';

interface OutletInformationStepProps {
  theme: ProfileUiTheme;
  view: RetailerProfileView;
  control: Control<ProfileEditSchema>;
  errors: FieldErrors<ProfileEditSchema>;
  latitude: string;
  longitude: string;
  accuracy: string;
  permission: string;
  locLoading?: boolean;
  onRefreshLocation: () => void;
}

const OutletInformationStepComponent = ({
  theme,
  view,
  control,
  errors,
  latitude,
  longitude,
  accuracy,
  permission,
  locLoading,
  onRefreshLocation,
}: OutletInformationStepProps) => (
  <View>
    <View
      style={[
        styles.card,
        Shadow.soft,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}>
      <View style={[styles.readOnly, { backgroundColor: theme.muted }]}>
        <Text style={[styles.readLabel, { color: theme.body }]}>
          Business Type
        </Text>
        <Text style={[styles.readValue, { color: theme.heading }]}>
          {view.business.businessType || '—'}
        </Text>
      </View>
      <Controller
        control={control}
        name="businessName"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Outlet / Business Name"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.businessName?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="gst"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="GST Number"
            value={value}
            onChangeText={text => onChange(text.toUpperCase())}
            onBlur={onBlur}
            autoCapitalize="characters"
            error={errors.gst?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="businessAddress"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Address"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.businessAddress?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="state"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="State"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.state?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="district"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="District"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.district?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="city"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="City"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.city?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="village"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Village"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.village?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="pincode"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Pincode"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            keyboardType="number-pad"
            maxLength={6}
            error={errors.pincode?.message}
          />
        )}
      />
    </View>

    <LocationCard
      theme={theme}
      latitude={latitude}
      longitude={longitude}
      accuracy={accuracy}
      permission={permission}
      loading={locLoading}
      onRefresh={onRefreshLocation}
    />
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  readOnly: {
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  readLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  readValue: {
    marginTop: 4,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
  },
});

export const OutletInformationStep = memo(OutletInformationStepComponent);
