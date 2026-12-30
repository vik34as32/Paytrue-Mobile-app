import React, { memo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Controller, type Control, type FieldErrors } from 'react-hook-form';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { FormField } from '@/modules/dmt/components/FormField';
import type { AddBeneficiaryForm as AddBeneficiaryFormValues } from '@/modules/dmt/validations';

interface AddBeneficiaryFormFieldsProps {
  control: Control<AddBeneficiaryFormValues>;
  errors: FieldErrors<AddBeneficiaryFormValues>;
  remitterMobile?: string;
  bankName?: string;
  branch?: string;
  ifscLoading?: boolean;
  ifscError?: string | null;
  fieldsLocked?: boolean;
  onIfscChange?: (ifsc: string) => void;
}

const AddBeneficiaryFormComponent = ({
  control,
  errors,
  remitterMobile,
  bankName,
  branch,
  ifscLoading,
  ifscError,
  fieldsLocked,
}: AddBeneficiaryFormFieldsProps) => (
  <View>
    <Text style={styles.hint}>
      Enter account details, verify IFSC via Razorpay, then verify bank before
      adding.
    </Text>

    <FormField
      label="Sender Mobile"
      value={remitterMobile || ''}
      editable={false}
    />

    <Controller
      control={control}
      name="accountHolderName"
      render={({ field: { onChange, onBlur, value } }) => (
        <FormField
          label="Beneficiary Name"
          placeholder="Name as per bank"
          value={value}
          onChangeText={onChange}
          onBlur={onBlur}
          editable={!fieldsLocked}
          error={errors.accountHolderName?.message}
        />
      )}
    />

    <Controller
      control={control}
      name="accountNumber"
      render={({ field: { onChange, onBlur, value } }) => (
        <FormField
          label="Account Number"
          placeholder="Enter account number"
          keyboardType="number-pad"
          value={value}
          onChangeText={onChange}
          onBlur={onBlur}
          editable={!fieldsLocked}
          error={errors.accountNumber?.message}
        />
      )}
    />

    <Controller
      control={control}
      name="confirmAccountNumber"
      render={({ field: { onChange, onBlur, value } }) => (
        <FormField
          label="Confirm Account Number"
          placeholder="Re-enter account number"
          keyboardType="number-pad"
          value={value}
          onChangeText={onChange}
          onBlur={onBlur}
          editable={!fieldsLocked}
          error={errors.confirmAccountNumber?.message}
        />
      )}
    />

    <Controller
      control={control}
      name="ifsc"
      render={({ field: { onChange, onBlur, value } }) => (
        <FormField
          label="IFSC Code"
          placeholder="e.g. SBIN0001234"
          autoCapitalize="characters"
          maxLength={11}
          value={value}
          onChangeText={text => onChange(text.toUpperCase())}
          onBlur={onBlur}
          editable={!fieldsLocked}
          error={errors.ifsc?.message || ifscError || undefined}
          rightSlot={
            ifscLoading ? (
              <ActivityIndicator size="small" color={Colors.primary} />
            ) : bankName ? (
              <MaterialCommunityIcons
                name="check-circle"
                size={20}
                color={Colors.success}
              />
            ) : null
          }
        />
      )}
    />

    <FormField
      label="Bank Name"
      placeholder={ifscLoading ? 'Looking up bank…' : 'Auto-filled from IFSC'}
      value={bankName || ''}
      editable={false}
    />
    <FormField
      label="Branch"
      placeholder={ifscLoading ? 'Looking up branch…' : 'Auto-filled from IFSC'}
      value={branch || ''}
      editable={false}
    />

    <Controller
      control={control}
      name="mobile"
      render={({ field: { onChange, onBlur, value } }) => (
        <FormField
          label="Mobile Number"
          placeholder="Beneficiary mobile (optional)"
          keyboardType="phone-pad"
          maxLength={10}
          value={value || ''}
          onChangeText={text => onChange(text.replace(/\D/g, ''))}
          onBlur={onBlur}
          editable={!fieldsLocked}
          error={errors.mobile?.message}
        />
      )}
    />
  </View>
);

const styles = StyleSheet.create({
  hint: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
});

export const AddBeneficiaryForm = memo(AddBeneficiaryFormComponent);
