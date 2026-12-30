import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { showToast } from '@/components/common/AppToast';
import { profileQueryKeys } from '@/lib/queryClient';
import { useRetailerProfile } from '@/modules/profile/hooks/useRetailerProfile';
import { mapProfileToEditForm } from '@/modules/profile/utils/mapProfileView';
import type { RetailerProfileView } from '@/modules/profile/types/profileView.types';
import { useAppDispatch } from '@/redux/hooks';
import { fetchProfile } from '@/redux/slices/profileSlice';
import { getGeoPoint } from '@/modules/dmt/utils/location';
import { buildUpdateUserPayload } from '@/modules/profile/utils/buildUpdateUserPayload';
import { editProfileDraftStorage } from '@/screens/Profile/EditProfile/services/draft.storage';
import { profileService } from '@/screens/Profile/EditProfile/services/profile.service';
import {
  EDIT_PROFILE_STEP_FIELDS,
  EDIT_PROFILE_STEPS,
  profileEditSchema,
  type EditProfileStepKey,
  type ProfileEditSchema,
} from '@/screens/Profile/EditProfile/validation/profile.schema';

export const useEditProfile = (onSuccess?: () => void) => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const { view, user, isLoading, isError, error, refresh } = useRetailerProfile();

  const [stepIndex, setStepIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [draftSaving, setDraftSaving] = useState(false);
  const [locLoading, setLocLoading] = useState(false);
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [locationAccuracy, setLocationAccuracy] = useState('—');
  const [locationPermission, setLocationPermission] = useState('Unknown');

  const form = useForm<ProfileEditSchema>({
    resolver: zodResolver(profileEditSchema),
    defaultValues: mapProfileToEditForm(view),
    mode: 'onChange',
  });

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    trigger,
    getValues,
    formState: { errors, isDirty },
  } = form;

  useEffect(() => {
    if (!view) {
      return;
    }
    let cancelled = false;
    (async () => {
      const draft = await editProfileDraftStorage.load();
      if (cancelled) {
        return;
      }
      const base = mapProfileToEditForm(view);
      reset(draft ? { ...base, ...draft } : base);
      setLatitude(
        view.business.latitude !== '—' ? view.business.latitude : '',
      );
      setLongitude(
        view.business.longitude !== '—' ? view.business.longitude : '',
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [view, reset]);

  const step = EDIT_PROFILE_STEPS[stepIndex];
  const progress = ((stepIndex + 1) / EDIT_PROFILE_STEPS.length) * 100;

  const setLocalImage = useCallback(
    (
      field:
        | 'profileImageUri'
        | 'passbookUri'
        | 'cancelledChequeUri'
        | 'ownerPhotoUri',
    ) =>
      (image: { uri: string } | null) => {
        setValue(field, image?.uri || '', {
          shouldDirty: true,
          shouldValidate: true,
        });
      },
    [setValue],
  );

  const validateCurrentStep = useCallback(async () => {
    const key = EDIT_PROFILE_STEPS[stepIndex].key;
    const fields = EDIT_PROFILE_STEP_FIELDS[key] as readonly (keyof ProfileEditSchema)[];
    if (!fields.length) {
      return trigger();
    }
    return trigger([...fields]);
  }, [stepIndex, trigger]);

  const goNext = useCallback(async () => {
    const ok = await validateCurrentStep();
    if (!ok) {
      showToast('Please fix the highlighted fields', 'error');
      return;
    }
    setStepIndex(i => Math.min(i + 1, EDIT_PROFILE_STEPS.length - 1));
  }, [validateCurrentStep]);

  const goBack = useCallback(() => {
    setStepIndex(i => Math.max(i - 1, 0));
  }, []);

  const goToStep = useCallback((index: number) => {
    setStepIndex(Math.max(0, Math.min(index, EDIT_PROFILE_STEPS.length - 1)));
  }, []);

  const saveDraft = useCallback(async () => {
    setDraftSaving(true);
    try {
      await editProfileDraftStorage.save(getValues());
      showToast('Draft saved on this device', 'success');
    } catch {
      showToast('Unable to save draft', 'error');
    } finally {
      setDraftSaving(false);
    }
  }, [getValues]);

  const submit = handleSubmit(async values => {
    if (!view) {
      showToast('Profile not loaded', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = buildUpdateUserPayload({
        values,
        view,
        user,
        latitude,
        longitude,
      });
      await profileService.update(payload);
      await editProfileDraftStorage.clear();
      await dispatch(fetchProfile({ force: true }));
      await queryClient.invalidateQueries({ queryKey: profileQueryKeys.me() });
      showToast('Profile updated successfully', 'success');
      onSuccess?.();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to update profile',
        'error',
      );
    } finally {
      setSaving(false);
    }
  });

  const refreshLocation = useCallback(async () => {
    setLocLoading(true);
    try {
      const point = await getGeoPoint();
      setLatitude(point.latitude);
      setLongitude(point.longitude);
      setLocationAccuracy('Device GPS');
      setLocationPermission('Granted / Available');
      showToast('Location refreshed', 'success');
    } catch {
      setLocationPermission('Denied / Unavailable');
      showToast('Unable to fetch location', 'error');
    } finally {
      setLocLoading(false);
    }
  }, []);

  const confirmExit = useCallback(
    (exit: () => void) => {
      if (!isDirty) {
        exit();
        return;
      }
      Alert.alert(
        'Unsaved changes',
        'You have unsaved edits. Save a local draft or discard?',
        [
          { text: 'Keep editing', style: 'cancel' },
          {
            text: 'Save draft',
            onPress: () => {
              void saveDraft().then(exit);
            },
          },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: exit,
          },
        ],
      );
    },
    [isDirty, saveDraft],
  );

  const values = watch();

  // Auto-save local draft while editing (device-only; does not hit API).
  useEffect(() => {
    if (!isDirty) {
      return;
    }
    const timer = setTimeout(() => {
      void editProfileDraftStorage.save(getValues());
    }, 1200);
    return () => clearTimeout(timer);
  }, [isDirty, values, getValues]);

  const meta = useMemo(
    () => ({
      steps: EDIT_PROFILE_STEPS,
      stepIndex,
      step,
      progress,
      isFirst: stepIndex === 0,
      isLast: stepIndex === EDIT_PROFILE_STEPS.length - 1,
    }),
    [progress, step, stepIndex],
  );

  return {
    view: view as RetailerProfileView | null,
    isLoading,
    isError,
    error,
    refresh,
    control,
    errors,
    values,
    setValue,
    setLocalImage,
    saving,
    draftSaving,
    locLoading,
    latitude,
    longitude,
    locationAccuracy,
    locationPermission,
    refreshLocation,
    meta,
    goNext,
    goBack,
    goToStep,
    saveDraft,
    submit,
    confirmExit,
    isDirty,
  };
};

export type UseEditProfileReturn = ReturnType<typeof useEditProfile>;
