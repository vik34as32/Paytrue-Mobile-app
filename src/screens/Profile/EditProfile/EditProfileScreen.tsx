import React, { memo, useCallback } from 'react';
import {
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button } from '@/components/common/Button';
import { useProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { ProfileViewSkeleton } from '@/modules/profile/components/ProfileViewSkeleton';
import type { ProfileStackParamList } from '@/modules/profile/navigation/types';
import type { RootStackParamList } from '@/navigation/types';
import { BankDetailsStep } from '@/screens/Profile/EditProfile/components/BankDetailsStep';
import { KYCDocumentsStep } from '@/screens/Profile/EditProfile/components/KYCDocumentsStep';
import { OutletInformationStep } from '@/screens/Profile/EditProfile/components/OutletInformationStep';
import { PersonalDetailsStep } from '@/screens/Profile/EditProfile/components/PersonalDetailsStep';
import { PreviewSubmitStep } from '@/screens/Profile/EditProfile/components/PreviewSubmitStep';
import { ProfileStepper } from '@/screens/Profile/EditProfile/components/ProfileStepper';
import { ProgressFooter } from '@/screens/Profile/EditProfile/components/ProgressFooter';
import { StepHeader } from '@/screens/Profile/EditProfile/components/StepHeader';
import { useEditProfile } from '@/screens/Profile/EditProfile/hooks/useEditProfile';

type Props = NativeStackScreenProps<
  ProfileStackParamList & RootStackParamList,
  'EditProfile'
>;

const EditProfileScreenComponent = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const theme = useProfileUiTheme();
  const profile = useEditProfile(() => navigation.goBack());

  const handleBack = useCallback(() => {
    if (profile.meta.isFirst) {
      profile.confirmExit(() => navigation.goBack());
      return;
    }
    profile.goBack();
  }, [navigation, profile]);

  const handleHeaderClose = useCallback(() => {
    profile.confirmExit(() => navigation.goBack());
  }, [navigation, profile]);

  if (profile.isLoading && !profile.view) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <StatusBar barStyle={theme.statusBar} />
        <ProfileViewSkeleton />
      </View>
    );
  }

  if (profile.isError || !profile.view) {
    return (
      <View
        style={[
          styles.centered,
          { backgroundColor: theme.background, paddingTop: insets.top },
        ]}>
        <StatusBar barStyle={theme.statusBar} />
        <MaterialCommunityIcons
          name="alert-circle-outline"
          size={48}
          color={theme.danger}
        />
        <Text style={[styles.errorTitle, { color: theme.heading }]}>
          Unable to load profile
        </Text>
        <Text style={[styles.errorBody, { color: theme.body }]}>
          {typeof profile.error === 'string' && profile.error
            ? profile.error
            : 'Please check your connection and try again.'}
        </Text>
        <Button
          title="Retry"
          onPress={() => void profile.refresh()}
          showArrow={false}
          style={styles.retry}
        />
      </View>
    );
  }

  const { step, stepIndex, progress, isFirst, isLast } = profile.meta;

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={theme.hero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <View style={styles.headerRow}>
          <Pressable
            onPress={handleHeaderClose}
            hitSlop={12}
            style={styles.headerBtn}>
            <MaterialCommunityIcons name="close" size={22} color="#FFF" />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text style={styles.headerTitle}>Edit Profile</Text>
            <Text style={styles.headerSub}>
              Step {stepIndex + 1} of {profile.meta.steps.length}
            </Text>
          </View>
          <Pressable
            onPress={() => void profile.saveDraft()}
            hitSlop={12}
            style={styles.headerBtn}>
            <MaterialCommunityIcons
              name="content-save-outline"
              size={22}
              color="#FFF"
            />
          </Pressable>
        </View>
      </LinearGradient>

      <View style={styles.stepperWrap}>
        <ProfileStepper
          stepIndex={stepIndex}
          theme={theme}
          onStepPress={profile.goToStep}
        />
      </View>

      <KeyboardAwareScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid
        extraScrollHeight={24}
        showsVerticalScrollIndicator={false}>
        <Animated.View key={step.key} entering={FadeInUp.duration(280)}>
          <StepHeader
            icon={step.icon}
            title={step.title}
            subtitle={step.subtitle}
            progress={progress}
            stepLabel={`Step ${stepIndex + 1} of ${profile.meta.steps.length}`}
            theme={theme}
          />

          <View style={styles.body}>
            {step.key === 'personal' ? (
              <PersonalDetailsStep
                theme={theme}
                view={profile.view}
                control={profile.control}
                errors={profile.errors}
                profileImageUri={profile.values.profileImageUri}
                onImageChange={profile.setLocalImage('profileImageUri')}
              />
            ) : null}

            {step.key === 'outlet' ? (
              <OutletInformationStep
                theme={theme}
                view={profile.view}
                control={profile.control}
                errors={profile.errors}
                latitude={profile.latitude}
                longitude={profile.longitude}
                accuracy={profile.locationAccuracy}
                permission={profile.locationPermission}
                locLoading={profile.locLoading}
                onRefreshLocation={() => void profile.refreshLocation()}
              />
            ) : null}

            {step.key === 'kyc' ? (
              <KYCDocumentsStep
                theme={theme}
                view={profile.view}
                control={profile.control}
                errors={profile.errors}
                ownerPhotoUri={profile.values.ownerPhotoUri}
                onOwnerPhotoChange={profile.setLocalImage('ownerPhotoUri')}
              />
            ) : null}

            {step.key === 'bank' ? (
              <BankDetailsStep
                theme={theme}
                view={profile.view}
                passbookUri={profile.values.passbookUri}
                cancelledChequeUri={profile.values.cancelledChequeUri}
                onPassbookChange={profile.setLocalImage('passbookUri')}
                onChequeChange={profile.setLocalImage('cancelledChequeUri')}
              />
            ) : null}

            {step.key === 'preview' ? (
              <PreviewSubmitStep
                theme={theme}
                values={profile.values}
                onEditStep={profile.goToStep}
              />
            ) : null}
          </View>
        </Animated.View>
      </KeyboardAwareScrollView>

      <ProgressFooter
        theme={theme}
        bottomInset={insets.bottom}
        isFirst={isFirst}
        isLast={isLast}
        nextLabel={isLast ? 'Update Profile' : 'Continue'}
        nextLoading={isLast ? profile.saving : false}
        draftLoading={profile.draftSaving}
        onBack={handleBack}
        onNext={() => {
          if (isLast) {
            void profile.submit();
            return;
          }
          void profile.goNext();
        }}
        onSaveDraft={() => void profile.saveDraft()}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  errorTitle: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    textAlign: 'center',
  },
  errorBody: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  retry: {
    marginTop: Spacing.lg,
    minWidth: 160,
    borderRadius: 16,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  headerCopy: {
    flex: 1,
    marginHorizontal: Spacing.md,
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: '#FFF',
  },
  headerSub: {
    marginTop: 2,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
  },
  stepperWrap: {
    marginTop: Spacing.md,
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingBottom: Spacing['4xl'],
  },
  body: {
    paddingHorizontal: Spacing.lg,
  },
});

export const EditProfileScreen = memo(EditProfileScreenComponent);
export default EditProfileScreen;
