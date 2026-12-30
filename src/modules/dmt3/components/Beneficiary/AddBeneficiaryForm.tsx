import React, { memo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Controller, type Control, type FieldErrors } from 'react-hook-form';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { FormField } from '@/modules/dmt/components/FormField';
import { BankSelectDropdown } from '@/modules/dmt3/components/Beneficiary/BankSelectDropdown';
import type { BankOption } from '@/modules/dmt3/types';
import type { AddBeneficiaryForm as AddBeneficiaryFormValues } from '@/modules/dmt3/validations';

interface AddBeneficiaryFormFieldsProps {
  control: Control<AddBeneficiaryFormValues>;
  errors: FieldErrors<AddBeneficiaryFormValues>;
  remitterMobile?: string;
  banks?: BankOption[];
  banksLoading?: boolean;
  selectedBankId?: string;
  bankName?: string;
  ifscLoading?: boolean;
  ifscError?: string | null;
  fieldsLocked?: boolean;
  verifyingAccount?: boolean;
  accountVerified?: boolean;
  verifyError?: string | null;
  verifiedName?: string;
  onBankSelect?: (bank: BankOption) => void;
  onVerifyAccount?: () => void;
}

const VerifySlot = ({
  loading,
  verified,
  disabled,
  onPress,
}: {
  loading?: boolean;
  verified?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}) => {
  if (loading) {
    return (
      <View style={styles.verifyPill}>
        <ActivityIndicator size="small" color={Colors.primary} />
        <Text style={styles.verifyText}>Checking</Text>
      </View>
    );
  }

  if (verified) {
    return (
      <View style={[styles.verifyPill, styles.verifyPillDone]}>
        <MaterialCommunityIcons
          name="check-decagram"
          size={16}
          color={Colors.success}
        />
        <Text style={styles.verifyDoneText}>Verified</Text>
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.verifyPill,
        styles.verifyPillReady,
        disabled ? styles.verifyPillDisabled : null,
        pressed && !disabled ? styles.verifyPillPressed : null,
      ]}
      android_ripple={{ color: 'rgba(255,255,255,0.2)' }}>
      <MaterialCommunityIcons name="shield-check" size={16} color={Colors.white} />
      <Text style={styles.verifyCtaText}>Verify</Text>
    </Pressable>
  );
};

const AddBeneficiaryFormComponent = ({
  control,
  errors,
  remitterMobile,
  banks = [],
  banksLoading,
  selectedBankId,
  bankName,
  ifscLoading,
  ifscError,
  fieldsLocked,
  verifyingAccount,
  accountVerified,
  verifyError,
  verifiedName,
  onBankSelect,
  onVerifyAccount,
}: AddBeneficiaryFormFieldsProps) => (
  <View>
    <Text style={styles.hint}>
      Select bank, enter account number, then tap Verify. The bank account
      holder name fills here so you can confirm the account is correct.
    </Text>

    <FormField
      label="Sender Mobile"
      value={remitterMobile || ''}
      editable={false}
    />

    <Controller
      control={control}
      name="bankId"
      render={() => (
        <BankSelectDropdown
          banks={banks}
          loading={banksLoading}
          selectedId={selectedBankId}
          selectedName={bankName}
          disabled={fieldsLocked}
          error={errors.bankId?.message}
          onSelect={bank => onBankSelect?.(bank)}
        />
      )}
    />

    <Controller
      control={control}
      name="ifsc"
      render={({ field: { onChange, onBlur, value } }) => (
        <FormField
          label="IFSC Code"
          placeholder="Auto-filled from bank"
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
          error={errors.accountNumber?.message || verifyError || undefined}
          rightSlot={
            fieldsLocked ? null : (
              <VerifySlot
                loading={verifyingAccount}
                verified={accountVerified}
                disabled={!value || verifyingAccount}
                onPress={onVerifyAccount}
              />
            )
          }
        />
      )}
    />

    <Controller
      control={control}
      name="accountHolderName"
      render={({ field: { onChange, onBlur, value } }) => {
        const holderName = (value || verifiedName || '').trim();
        return (
          <>
            {accountVerified && holderName ? (
              <View style={styles.verifiedBanner}>
                <MaterialCommunityIcons
                  name="account-check"
                  size={20}
                  color={Colors.success}
                />
                <View style={styles.verifiedCopy}>
                  <Text style={styles.verifiedLabel}>
                    Bank account holder name
                  </Text>
                  <Text style={styles.verifiedName}>{holderName}</Text>
                </View>
              </View>
            ) : null}
            <FormField
              label="Account Holder Name"
              placeholder="Auto-filled after verify"
              value={holderName}
              onChangeText={onChange}
              onBlur={onBlur}
              editable={!fieldsLocked && !(accountVerified && holderName)}
              error={errors.accountHolderName?.message}
              rightSlot={
                accountVerified && holderName ? (
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={20}
                    color={Colors.success}
                  />
                ) : null
              }
            />
          </>
        );
      }}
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
  verifyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  verifyPillReady: {
    backgroundColor: Colors.primary,
  },
  verifyPillPressed: {
    opacity: 0.86,
  },
  verifyPillDisabled: {
    backgroundColor: Colors.tabInactive,
  },
  verifyPillDone: {
    backgroundColor: Colors.secureBg,
  },
  verifyCtaText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: Colors.white,
  },
  verifyText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.primary,
  },
  verifyDoneText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: Colors.success,
  },
  verifiedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.secureBg,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  verifiedCopy: {
    flex: 1,
  },
  verifiedLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
  verifiedName: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
    marginTop: 1,
  },
});

export const AddBeneficiaryForm = memo(AddBeneficiaryFormComponent);
