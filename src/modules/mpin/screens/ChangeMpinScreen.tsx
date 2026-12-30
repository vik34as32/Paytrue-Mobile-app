import React, { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { MpinInput } from '@/modules/mpin/components/MpinInput';
import { MpinStrength } from '@/modules/mpin/components/MpinStrength';
import { useChangeMpin } from '@/modules/mpin/hooks/useMpin';
import type { ProfileStackParamList } from '@/modules/profile/navigation/types';
import {
  changeMpinSchema,
  type ChangeMpinForm,
  isValidMpinLength,
} from '@/modules/mpin/validations/mpin.validation';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { getErrorMessage } from '@/utils/error';

type Props = NativeStackScreenProps<ProfileStackParamList, 'ChangeMpin'>;

const ChangeMpinScreenComponent = ({ navigation }: Props) => {
  const changeMpin = useChangeMpin();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<ChangeMpinForm>({
    resolver: zodResolver(changeMpinSchema),
    defaultValues: {
      oldMpin: '',
      newMpin: '',
      confirmMpin: '',
    },
    mode: 'onChange',
  });

  const oldMpin = useWatch({ control, name: 'oldMpin' }) || '';
  const newMpin = useWatch({ control, name: 'newMpin' }) || '';
  const confirmMpin = useWatch({ control, name: 'confirmMpin' }) || '';

  const canSubmit = useMemo(
    () =>
      isValid &&
      isValidMpinLength(oldMpin) &&
      isValidMpinLength(newMpin) &&
      newMpin === confirmMpin &&
      oldMpin !== newMpin &&
      !changeMpin.isPending,
    [changeMpin.isPending, confirmMpin, isValid, newMpin, oldMpin],
  );

  const onSubmit = handleSubmit(async values => {
    try {
      const result = await changeMpin.mutateAsync({
        oldMpin: values.oldMpin,
        newMpin: values.newMpin,
        confirmMpin: values.confirmMpin,
      });
      reset({ oldMpin: '', newMpin: '', confirmMpin: '' });
      showToast(result.message || 'MPIN changed successfully', 'success');
      navigation.goBack();
    } catch (error) {
      showToast(getErrorMessage(error, 'Unable to change MPIN'), 'error');
    }
  });

  return (
    <AuthScreen
      title="Change MPIN"
      subtitle="Update your transaction MPIN"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title={changeMpin.isPending ? 'Updating…' : 'Update MPIN'}
          onPress={onSubmit}
          loading={changeMpin.isPending}
          disabled={!canSubmit}
        />
      }>
      <Animated.View entering={FadeInUp.duration(350)}>
        <View style={styles.banner}>
          <MaterialCommunityIcons
            name="shield-key-outline"
            size={22}
            color={Colors.primary}
          />
          <Text style={styles.bannerText}>
            Enter your current MPIN, then choose a new 4 or 6 digit MPIN.
          </Text>
        </View>

        <Controller
          control={control}
          name="oldMpin"
          render={({ field: { onChange, onBlur, value } }) => (
            <MpinInput
              label="Current MPIN"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.oldMpin?.message}
              autoFocus
            />
          )}
        />
        <Controller
          control={control}
          name="newMpin"
          render={({ field: { onChange, onBlur, value } }) => (
            <MpinInput
              label="New MPIN"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.newMpin?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="confirmMpin"
          render={({ field: { onChange, onBlur, value } }) => (
            <MpinInput
              label="Confirm MPIN"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.confirmMpin?.message}
            />
          )}
        />

        <MpinStrength mpin={newMpin} />

        <Pressable
          onPress={() => navigation.navigate('ForgotMpin', { source: 'app' })}
          hitSlop={8}>
          <Text style={styles.forgot}>Forgot MPIN?</Text>
        </Pressable>
      </Animated.View>
    </AuthScreen>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'flex-start',
    backgroundColor: Colors.softBlue,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.softBlueMid,
  },
  bannerText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 20,
  },
  forgot: {
    marginTop: Spacing.sm,
    textAlign: 'center',
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
});

export const ChangeMpinScreen = memo(ChangeMpinScreenComponent);
