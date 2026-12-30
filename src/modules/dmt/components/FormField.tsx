import React, { memo } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { Colors } from '@/constants/colors';
import { Layout, Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface FormFieldProps extends TextInputProps {
  label: string;
  error?: string;
  rightSlot?: React.ReactNode;
}

const FormFieldComponent = ({
  label,
  error,
  rightSlot,
  editable = true,
  style,
  ...rest
}: FormFieldProps) => (
  <View style={styles.wrapper}>
    <Text style={styles.label}>{label}</Text>
    <View
      style={[
        styles.field,
        !editable ? styles.fieldReadonly : null,
        error ? styles.fieldError : null,
      ]}>
      <TextInput
        placeholderTextColor={Colors.tabInactive}
        style={[styles.input, !editable ? styles.inputReadonly : null, style]}
        editable={editable}
        {...rest}
      />
      {rightSlot}
    </View>
    {error ? <Text style={styles.error}>{error}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
    color: Colors.heading,
    marginBottom: Spacing.sm,
  },
  field: {
    minHeight: Layout.inputHeight,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  fieldError: {
    borderColor: Colors.danger,
  },
  fieldReadonly: {
    backgroundColor: Colors.inputBackground,
  },
  input: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.heading,
    paddingVertical: Spacing.md,
  },
  inputReadonly: {
    color: Colors.body,
  },
  error: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.danger,
  },
});

export const FormField = memo(FormFieldComponent);
