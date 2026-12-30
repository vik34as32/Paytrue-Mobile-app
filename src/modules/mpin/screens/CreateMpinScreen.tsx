import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CommonActions,
  useNavigation,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { MpinInput } from '@/modules/mpin/components/MpinInput';
import { MpinStrength } from '@/modules/mpin/components/MpinStrength';
import { MpinSuccessOverlay } from '@/modules/mpin/components/MpinSuccessOverlay';
import { useCreateMpin, useMpinStatus } from '@/modules/mpin/hooks/useMpin';
import type { ProfileStackParamList } from '@/modules/profile/navigation/types';
import type { RootStackParamList } from '@/navigation/types';
import {
  createMpinSchema,
  type CreateMpinForm,
  isValidMpinLength,
} from '@/modules/mpin/validations/mpin.validation';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { getErrorMessage } from '@/utils/error';

type Nav = NativeStackNavigationProp<
  RootStackParamList & ProfileStackParamList
>;

const CreateMpinScreenComponent = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const createMpin = useCreateMpin();
  const { refetch } = useMpinStatus(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<CreateMpinForm>({
    resolver: zodResolver(createMpinSchema),
    defaultValues: { mpin: '', confirmMpin: '' },
    mode: 'onChange',
  });

  const mpin = useWatch({ control, name: 'mpin' }) || '';
  const confirmMpin = useWatch({ control, name: 'confirmMpin' }) || '';

  const canSubmit = useMemo(
    () =>
      isValid &&
      isValidMpinLength(mpin) &&
      mpin === confirmMpin &&
      !createMpin.isPending,
    [confirmMpin, createMpin.isPending, isValid, mpin],
  );

  const goNext = useCallback(() => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'RegisterBiometric' }],
      }),
    );
  }, [navigation]);

  const onSubmit = handleSubmit(async values => {
    try {
      const result = await createMpin.mutateAsync({
        mpin: values.mpin,
        confirmMpin: values.confirmMpin,
      });
      reset({ mpin: '', confirmMpin: '' });
      setShowSuccess(true);
      showToast(result.message || 'MPIN Created Successfully', 'success');
      await refetch();
      setTimeout(() => {
        setShowSuccess(false);
        goNext();
      }, 1400);
    } catch (error) {
      showToast(getErrorMessage(error, 'Unable to create MPIN'), 'error');
    }
  });

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={[Colors.darkBlue, Colors.darkBlueMid, Colors.primaryDark]}
        style={styles.hero}>
        <Animated.View entering={ZoomIn.duration(420)} style={styles.shield}>
          <MaterialCommunityIcons
            name="shield-lock"
            size={56}
            color={Colors.white}
          />
        </Animated.View>
        <Animated.Text
          entering={FadeInUp.delay(80).duration(360)}
          style={styles.heading}>
          Create Secure MPIN
        </Animated.Text>
        <Animated.Text
          entering={FadeInUp.delay(140).duration(360)}
          style={styles.sub}>
          Create your secure transaction MPIN.
        </Animated.Text>
      </LinearGradient>

      <Animated.View
        entering={FadeInDown.delay(120).duration(400)}
        style={styles.body}>
        <View style={styles.card}>
          <Text style={styles.cardHint}>
            Choose a 4 or 6 digit MPIN. Never share it with anyone.
          </Text>

          <Controller
            control={control}
            name="mpin"
            render={({ field: { onChange, onBlur, value } }) => (
              <MpinInput
                label="MPIN"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.mpin?.message}
                autoFocus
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

          <MpinStrength mpin={mpin} />

          <GradientButton
            title={createMpin.isPending ? 'Creating…' : 'Create MPIN'}
            onPress={onSubmit}
            loading={createMpin.isPending}
            disabled={!canSubmit}
          />

          {createMpin.isPending ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={Colors.primary} />
              <Text style={styles.loadingText}>Securing your MPIN…</Text>
            </View>
          ) : null}
        </View>

        <Pressable style={styles.skipHint} disabled accessibilityRole="text">
          <Text style={styles.skipText}>
            MPIN is required to protect wallet, DMT, AEPS and transfers.
          </Text>
        </Pressable>
      </Animated.View>

      <MpinSuccessOverlay
        visible={showSuccess}
        title="MPIN Created"
        subtitle="Redirecting to dashboard…"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.homeBackground,
  },
  hero: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing['3xl'],
    borderBottomLeftRadius: Radius['3xl'],
    borderBottomRightRadius: Radius['3xl'],
    alignItems: 'center',
  },
  shield: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  heading: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.white,
    textAlign: 'center',
  },
  sub: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.88)',
    textAlign: 'center',
  },
  body: {
    flex: 1,
    marginTop: -Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 28,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  cardHint: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  loadingRow: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  loadingText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  skipHint: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  skipText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.tabInactive,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export const CreateMpinScreen = memo(CreateMpinScreenComponent);
