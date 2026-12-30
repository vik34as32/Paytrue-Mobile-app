import React, { memo, useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { registerUnauthorizedHandler } from '@/api/api';
import { AppErrorBoundary } from '@/components/common/AppErrorBoundary';
import { Colors } from '@/constants/colors';
import { MpinVerifyProvider } from '@/modules/mpin';
import { AuthNavigator } from '@/navigation/AuthNavigator';
import { AppNavigator } from '@/navigation/AppNavigator';
import { navigationRef } from '@/navigation/navigationRef';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { forceLogout, hydrateAuth } from '@/redux/slices/authSlice';
import { clearBiometricStatus } from '@/redux/slices/biometricKycSlice';
import { fetchProfile, hydrateProfile } from '@/redux/slices/profileSlice';
import {
  clearServiceMaster,
  fetchServiceMaster,
  hydrateServiceMaster,
} from '@/redux/slices/serviceMasterSlice';
import { storage } from '@/utils/storage';

const RootNavigatorComponent = () => {
  const dispatch = useAppDispatch();
  const { hydrated, isAuthenticated } = useAppSelector(state => state.auth);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      storage.clearSession();
      dispatch(clearBiometricStatus());
      dispatch(clearServiceMaster());
      dispatch(forceLogout());
    });
    dispatch(hydrateAuth()).then(result => {
      if (hydrateAuth.fulfilled.match(result) && result.payload.accessToken) {
        dispatch(hydrateProfile()).then(() => {
          // Soft fetch — skipped if another screen already loaded within TTL
          dispatch(fetchProfile());
        });
      }
    });
  }, [dispatch]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    // Soft post-login bootstrap (never throw to JS)
    void Promise.allSettled([
      dispatch(fetchProfile({ force: true })),
      dispatch(hydrateServiceMaster()).then(() =>
        dispatch(fetchServiceMaster(false)),
      ),
    ]);
  }, [dispatch, isAuthenticated]);

  if (!hydrated) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <MpinVerifyProvider>
        <AppErrorBoundary label="RootNavigator">
          {isAuthenticated ? <AppNavigator /> : <AuthNavigator />}
        </AppErrorBoundary>
      </MpinVerifyProvider>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.homeBackground,
  },
});

export const RootNavigator = memo(RootNavigatorComponent);
