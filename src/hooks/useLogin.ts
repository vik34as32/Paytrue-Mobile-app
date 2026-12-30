import { useCallback, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  login,
  type LoginThunkResult,
} from '@/redux/slices/authSlice';
import { fetchProfile } from '@/redux/slices/profileSlice';
import { fetchServiceMaster } from '@/redux/slices/serviceMasterSlice';
import { showToast } from '@/components/common/AppToast';
import type {
  EmailLoginFormValues,
  LoginTab,
  MobileLoginFormValues,
} from '@/types/auth';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

export const useLogin = () => {
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector(state => state.auth);
  const [activeTab, setActiveTab] = useState<LoginTab>('mobile');
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);

  const loading = submitting || status === 'loading';

  const afterLogin = useCallback(async () => {
    showToast('Login successful', 'success');
    dispatch(fetchProfile({ force: true }));
    try {
      await dispatch(fetchServiceMaster(true)).unwrap();
    } catch (err) {
      showToast(
        typeof err === 'string' ? err : 'Unable to load services catalog',
        'error',
      );
    }
  }, [dispatch]);

  const handleLoginResult = useCallback(
    async (
      payload: LoginThunkResult,
      destination: { identifier: string; method: 'mobile' | 'email' },
    ) => {
      if (payload.kind === 'requiresOtp') {
        navigation.replace('VerifyLoginOtp', {
          identifier: payload.identifier || destination.identifier,
          method: payload.method || destination.method,
        });
        return;
      }
      await afterLogin();
    },
    [afterLogin, navigation],
  );

  const runLogin = useCallback(
    async (
      body: Parameters<typeof login>[0],
      destination: { identifier: string; method: 'mobile' | 'email' },
    ) => {
      if (inFlight.current) {
        return;
      }
      inFlight.current = true;
      setSubmitting(true);
      try {
        const result = await dispatch(login(body));
        if (login.fulfilled.match(result)) {
          await handleLoginResult(result.payload, destination);
        }
      } finally {
        inFlight.current = false;
        setSubmitting(false);
      }
    },
    [dispatch, handleLoginResult],
  );

  const loginWithMobile = useCallback(
    async (values: MobileLoginFormValues) => {
      await runLogin(
        {
          mobile: values.mobile,
          password: values.password,
          rememberMe: values.rememberMe,
        },
        { identifier: values.mobile, method: 'mobile' },
      );
    },
    [runLogin],
  );

  const loginWithEmail = useCallback(
    async (values: EmailLoginFormValues) => {
      await runLogin(
        {
          email: values.email,
          password: values.password,
          rememberMe: values.rememberMe,
        },
        { identifier: values.email, method: 'email' },
      );
    },
    [runLogin],
  );

  return {
    activeTab,
    setActiveTab,
    loading,
    error,
    loginWithMobile,
    loginWithEmail,
  };
};
