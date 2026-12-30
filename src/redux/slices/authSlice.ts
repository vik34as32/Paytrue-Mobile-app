import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { authService } from '@/services/auth.service';
import { checkLoginWithoutOtp } from '@/services/permissions.service';
import type {
  AuthUser,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  LoginPayload,
  LoginResponseData,
  ResetPasswordPayload,
  VerifyResetOtpPayload,
} from '@/types/api';
import {
  parseAuthApiError,
  pickLoginToken,
  pickMfaToken,
  pickRefreshToken,
  pickRequiresOtp,
  pickSessionAccessToken,
} from '@/utils/authErrors';
import { getErrorMessage } from '@/utils/error';
import {
  canLoginWithoutOtp,
  isLoginWithoutOtpRole,
  pickUserTypeFromAuthUser,
} from '@/utils/loginWithoutOtp';
import { maskLoginIdentifier } from '@/utils/maskIdentifier';
import { getRole } from '@/utils/profile';
import { storage } from '@/utils/storage';

export type LoginThunkResult =
  | {
      kind: 'authenticated';
      accessToken: string;
      refreshToken: string;
      user: AuthUser;
      role: string | null;
      rememberMe: boolean;
      loginSessionId: string | null;
      message?: string;
    }
  | {
      kind: 'requiresOtp';
      loginToken: string;
      mfaToken: string;
      rememberMe: boolean;
      identifier: string;
      method: 'mobile' | 'email';
      message?: string;
    };

interface AuthState {
  hydrated: boolean;
  isAuthenticated: boolean;
  /** True when login OTP is pending (loginToken present, no accessToken). */
  pendingLoginOtp: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  loginToken: string | null;
  mfaToken: string | null;
  user: AuthUser | null;
  role: string | null;
  rememberMe: boolean;
  loginSessionId: string | null;
  pendingLoginIdentifier: string | null;
  pendingLoginMethod: 'mobile' | 'email' | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  otpMessage: string | null;
  resetMobile: string | null;
  resetEmail: string | null;
  verifiedOtp: string | null;
  otpRemainingAttempts: number | null;
  otpLocked: boolean;
  otpExpired: boolean;
}

const initialState: AuthState = {
  hydrated: false,
  isAuthenticated: false,
  pendingLoginOtp: false,
  accessToken: null,
  refreshToken: null,
  loginToken: null,
  mfaToken: null,
  user: null,
  role: null,
  rememberMe: true,
  loginSessionId: null,
  pendingLoginIdentifier: null,
  pendingLoginMethod: null,
  status: 'idle',
  error: null,
  otpMessage: null,
  resetMobile: null,
  resetEmail: null,
  verifiedOtp: null,
  otpRemainingAttempts: null,
  otpLocked: false,
  otpExpired: false,
};

export const hydrateAuth = createAsyncThunk('auth/hydrate', async () => {
  const loginToken = await storage.getLoginToken();
  const mfaToken = await storage.getMfaToken();
  const accessToken = await storage.getAccessToken();
  const pendingDisplay = await storage.getPendingLoginDisplay();

  // Mid-OTP restart: challenge loginToken present, session accessToken not yet
  if (loginToken && !accessToken) {
    return {
      accessToken: null as string | null,
      refreshToken: null as string | null,
      user: null as AuthUser | null,
      role: null as string | null,
      rememberMe: true,
      loginToken,
      mfaToken: mfaToken || null,
      pendingLoginOtp: true,
      pendingLoginIdentifier: pendingDisplay.identifier,
      pendingLoginMethod: pendingDisplay.method,
    };
  }

  const rememberMe = await storage.getRememberMe();
  if (!rememberMe) {
    await storage.clearSession();
    return {
      accessToken: null as string | null,
      refreshToken: null as string | null,
      user: null as AuthUser | null,
      role: null as string | null,
      rememberMe: false,
      loginToken: null as string | null,
      mfaToken: null as string | null,
      pendingLoginOtp: false,
      pendingLoginIdentifier: null as string | null,
      pendingLoginMethod: null as 'mobile' | 'email' | null,
    };
  }

  const [refreshToken, user, role] = await Promise.all([
    storage.getRefreshToken(),
    storage.getUser(),
    storage.getRole(),
  ]);

  await storage.clearPendingLoginDisplay();

  return {
    accessToken,
    refreshToken,
    user,
    role,
    rememberMe,
    loginToken: loginToken || null,
    mfaToken: null as string | null,
    pendingLoginOtp: false,
    pendingLoginIdentifier: null as string | null,
    pendingLoginMethod: null as 'mobile' | 'email' | null,
  };
});

type ApiEnvelope = {
  success?: boolean;
  message?: string;
  data?: LoginResponseData;
  requiresOtp?: boolean;
  loginToken?: string;
  accessToken?: string;
  refreshToken?: string;
  user?: AuthUser;
  loginSessionId?: string;
};

const pickLoginUser = (
  envelope: ApiEnvelope | null | undefined,
  nested: LoginResponseData | null,
): AuthUser | undefined =>
  nested?.user || envelope?.user || undefined;

const persistAuthenticatedSession = async (
  envelope: ApiEnvelope,
  nested: LoginResponseData | null,
  rememberMe: boolean,
): Promise<Extract<LoginThunkResult, { kind: 'authenticated' }> | null> => {
  const accessToken = pickSessionAccessToken(envelope);
  const refreshToken = pickRefreshToken(envelope);
  const user = pickLoginUser(envelope, nested);

  if (!accessToken || !user) {
    return null;
  }

  const role = getRole(user);
  await storage.removeMfaToken();
  await storage.setSession({
    accessToken,
    refreshToken,
    user,
    role,
    rememberMe,
  });
  await storage.setLoginToken(accessToken);

  return {
    kind: 'authenticated',
    accessToken,
    refreshToken: refreshToken || '',
    user,
    role,
    rememberMe,
    loginSessionId: nested?.loginSessionId ?? envelope.loginSessionId ?? null,
    message: envelope.message,
  };
};

/**
 * Eligible retailer / distributor / MD may skip OTP UI when LOGIN_WITHOUT_OTP
 * is explicitly allowed. Failures and missing grants keep the OTP screen.
 * ADMIN / SUPER_ADMIN never skip here.
 */
const shouldSkipLoginOtpUi = async (
  envelope: ApiEnvelope,
  nested: LoginResponseData | null,
): Promise<boolean> => {
  if (pickMfaToken(envelope)) {
    return false;
  }
  const user = pickLoginUser(envelope, nested);
  const userType = pickUserTypeFromAuthUser(user);
  if (!isLoginWithoutOtpRole(userType)) {
    return false;
  }
  const sessionJwt = pickSessionAccessToken(envelope);
  if (!sessionJwt) {
    return false;
  }
  const allowed = await checkLoginWithoutOtp(sessionJwt);
  return canLoginWithoutOtp(userType, allowed);
};

export const login = createAsyncThunk(
  'auth/login',
  async (
    payload: LoginPayload & { rememberMe?: boolean },
    { rejectWithValue },
  ) => {
    try {
      const { rememberMe = true, ...body } = payload;
      const response = await authService.login(body);
      const envelope = response.data as ApiEnvelope;
      const nested = (envelope?.data || null) as LoginResponseData | null;

      if (envelope?.success === false) {
        return rejectWithValue(envelope.message || 'Login failed');
      }

      const otpRequired =
        pickRequiresOtp(envelope) || nested?.requiresOtp === true;

      const method: 'mobile' | 'email' = body.email ? 'email' : 'mobile';
      const identifier = maskLoginIdentifier(
        body.email || body.mobile,
        method,
      );

      if (otpRequired) {
        const skipOtpUi = await shouldSkipLoginOtpUi(envelope, nested);
        if (skipOtpUi) {
          const authenticated = await persistAuthenticatedSession(
            envelope,
            nested,
            rememberMe,
          );
          if (authenticated) {
            await storage.clearPendingLoginDisplay();
            return authenticated;
          }
        }

        const loginToken = pickLoginToken(envelope);
        const mfaToken = pickMfaToken(envelope);
        if (!loginToken) {
          return rejectWithValue(
            'Login OTP required but loginToken was missing',
          );
        }
        await storage.setLoginToken(loginToken);
        if (mfaToken) {
          await storage.setMfaToken(mfaToken);
        } else {
          await storage.removeMfaToken();
        }
        await storage.setRememberMe(rememberMe);
        await storage.setPendingLoginDisplay(identifier, method);
        return {
          kind: 'requiresOtp',
          loginToken,
          mfaToken,
          rememberMe,
          identifier,
          method,
          message: envelope.message || 'OTP sent successfully',
        } satisfies LoginThunkResult;
      }

      const authenticated = await persistAuthenticatedSession(
        envelope,
        nested,
        rememberMe,
      );
      if (!authenticated) {
        return rejectWithValue(envelope?.message || 'Login failed');
      }
      await storage.clearPendingLoginDisplay();
      return authenticated;
    } catch (error) {
      const parsed = parseAuthApiError(error, 'Login failed', 'login');
      return rejectWithValue(parsed.message);
    }
  },
);

export const verifyLoginOtp = createAsyncThunk(
  'auth/verifyLoginOtp',
  async (otp: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      const loginToken =
        state.auth.loginToken || (await storage.getLoginToken());
      const mfaToken =
        state.auth.mfaToken || (await storage.getMfaToken()) || '';

      if (!loginToken) {
        return rejectWithValue({
          message: 'Login session expired. Please login again.',
        });
      }

      const payload = {
        loginToken,
        mfaToken,
        otp,
      };

      const response = await authService.verifyLoginOtp(payload);
      const envelope = (response?.data || {}) as ApiEnvelope & LoginResponseData;
      const nested = (envelope.data || null) as LoginResponseData | null;

      if (envelope.success === false) {
        return rejectWithValue({
          message: envelope.message || 'Invalid OTP',
        });
      }

      // PayTrue verify-login-otp returns session JWT as root `loginToken`
      const accessToken = pickSessionAccessToken(envelope);
      const refreshToken = pickRefreshToken(envelope);
      const user =
        nested?.user ||
        ((envelope as { user?: AuthUser }).user as AuthUser | undefined);
      const loginSessionId =
        nested?.loginSessionId ||
        (typeof (envelope as { loginSessionId?: string }).loginSessionId ===
        'string'
          ? (envelope as { loginSessionId: string }).loginSessionId
          : null);

      if (!accessToken || !user) {
        return rejectWithValue({
          message: envelope.message || 'Invalid OTP response from server',
        });
      }

      const role = getRole(user);
      const rememberMe = state.auth.rememberMe === true;

      try {
        await storage.setSession({
          accessToken,
          refreshToken,
          user,
          role,
          rememberMe,
        });
        await storage.setLoginToken(accessToken);
        await storage.removeMfaToken();
        await storage.clearPendingLoginDisplay();
      } catch (storageError) {
        console.log('[OTP] Storage save failed', storageError);
        return rejectWithValue({
          message:
            storageError instanceof Error
              ? storageError.message
              : 'Unable to save login session. Please try again.',
        });
      }

      return {
        accessToken,
        refreshToken: refreshToken || '',
        user,
        role,
        loginSessionId,
        message: envelope.message || 'Login successful',
      };
    } catch (error) {
      const parsed = parseAuthApiError(error, 'OTP verification failed', 'otp');
      return rejectWithValue({
        message: parsed.message,
        remainingAttempts: parsed.remainingAttempts,
        locked: parsed.locked,
        expired: parsed.expired,
        status: parsed.status,
      });
    }
  },
);

export const resendLoginOtp = createAsyncThunk(
  'auth/resendLoginOtp',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      const loginToken =
        state.auth.loginToken || (await storage.getLoginToken());
      const mfaToken =
        state.auth.mfaToken || (await storage.getMfaToken()) || undefined;
      if (!loginToken) {
        return rejectWithValue('Login session expired. Please login again.');
      }
      const response = await authService.resendLoginOtp({
        loginToken,
        mfaToken,
      });
      if (response.data?.success === false) {
        return rejectWithValue(response.data.message || 'Unable to resend OTP');
      }
      // Backend may rotate loginToken / mfaToken
      const nextToken = pickLoginToken(response.data);
      const nextMfa = pickMfaToken(response.data);
      if (nextToken) {
        await storage.setLoginToken(nextToken);
      }
      if (nextMfa) {
        await storage.setMfaToken(nextMfa);
      }
      return {
        message: response.data?.message || 'OTP resent successfully',
        loginToken: nextToken || loginToken,
        mfaToken: nextMfa || mfaToken || '',
      };
    } catch (error) {
      const parsed = parseAuthApiError(error, 'Unable to resend OTP');
      return rejectWithValue(parsed.message);
    }
  },
);

export const forgotPassword = createAsyncThunk(
  'auth/forgotPassword',
  async (payload: ForgotPasswordPayload, { rejectWithValue }) => {
    try {
      const response = await authService.forgotPassword(payload);
      if (!response.data?.success) {
        return rejectWithValue(response.data?.message || 'Unable to send OTP');
      }
      return {
        message: response.data.message || 'OTP sent successfully',
        mobile: payload.mobile ?? null,
        email: payload.email ?? null,
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Unable to send OTP'));
    }
  },
);

export const verifyResetOtp = createAsyncThunk(
  'auth/verifyResetOtp',
  async (payload: VerifyResetOtpPayload, { rejectWithValue }) => {
    try {
      const response = await authService.verifyResetOtp(payload);
      if (!response.data?.success) {
        return rejectWithValue(response.data?.message || 'Invalid OTP');
      }
      return {
        message: response.data.message || 'OTP verified',
        otp: payload.otp,
        mobile: payload.mobile ?? null,
        email: payload.email ?? null,
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'OTP verification failed'));
    }
  },
);

export const resendOtp = createAsyncThunk(
  'auth/resendOtp',
  async (payload: ForgotPasswordPayload, { rejectWithValue }) => {
    try {
      if (!payload.mobile && !payload.email) {
        return rejectWithValue('Email or mobile required');
      }

      // Same channel as forgot-password: { email } | { mobile }
      const response = await authService.forgotPassword(payload);

      if (!response.data?.success) {
        return rejectWithValue(response.data?.message || 'Unable to resend OTP');
      }
      return {
        message: response.data.message || 'OTP resent successfully',
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Unable to resend OTP'));
    }
  },
);

export const resetPassword = createAsyncThunk(
  'auth/resetPassword',
  async (payload: ResetPasswordPayload, { rejectWithValue }) => {
    try {
      const response = await authService.resetPassword(payload);
      if (!response.data?.success) {
        return rejectWithValue(response.data?.message || 'Unable to reset password');
      }
      return { message: response.data.message || 'Password reset successful' };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Unable to reset password'));
    }
  },
);

export const changePassword = createAsyncThunk(
  'auth/changePassword',
  async (payload: ChangePasswordPayload, { rejectWithValue }) => {
    try {
      const response = await authService.changePassword(payload);
      if (!response.data?.success) {
        return rejectWithValue(response.data?.message || 'Unable to change password');
      }
      return { message: response.data.message || 'Password changed successfully' };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Unable to change password'));
    }
  },
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      const refreshToken = state.auth.refreshToken;
      const loginSessionId = state.auth.loginSessionId;
      try {
        await authService.logout({
          refreshToken: refreshToken ?? undefined,
          loginSessionId: loginSessionId ?? undefined,
        });
      } catch {
        // Always clear local session even if API fails.
      }
      await storage.clearSession();
      return true;
    } catch (error) {
      await storage.clearSession();
      return rejectWithValue(getErrorMessage(error, 'Logout failed'));
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    clearOtpMessage(state) {
      state.otpMessage = null;
    },
    clearLoginOtpFlags(state) {
      state.otpRemainingAttempts = null;
      state.otpLocked = false;
      state.otpExpired = false;
      state.error = null;
    },
    abandonLoginOtp(state) {
      state.pendingLoginOtp = false;
      state.loginToken = null;
      state.mfaToken = null;
      state.otpLocked = false;
      state.otpExpired = false;
      state.otpRemainingAttempts = null;
      state.pendingLoginIdentifier = null;
      state.pendingLoginMethod = null;
    },
    setCredentials(
      state,
      action: PayloadAction<{
        accessToken: string | null;
        refreshToken?: string | null;
        user?: AuthUser | null;
      }>,
    ) {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken ?? state.refreshToken;
      if (action.payload.user !== undefined) {
        state.user = action.payload.user;
        state.role = action.payload.user ? getRole(action.payload.user) : null;
      }
      state.isAuthenticated = Boolean(action.payload.accessToken);
      state.pendingLoginOtp = false;
      state.loginToken = action.payload.accessToken;
      state.mfaToken = null;
    },
    forceLogout(state) {
      Object.assign(state, {
        ...initialState,
        hydrated: true,
      });
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        state.hydrated = true;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.user = action.payload.user;
        state.role = action.payload.role;
        state.rememberMe = action.payload.rememberMe;
        state.loginToken = action.payload.loginToken;
        state.mfaToken = action.payload.mfaToken ?? null;
        state.pendingLoginOtp = action.payload.pendingLoginOtp;
        state.pendingLoginIdentifier =
          action.payload.pendingLoginIdentifier ?? null;
        state.pendingLoginMethod = action.payload.pendingLoginMethod ?? null;
        state.isAuthenticated = Boolean(action.payload.accessToken);
        state.status = 'idle';
      })
      .addCase(hydrateAuth.rejected, state => {
        state.hydrated = true;
        state.isAuthenticated = false;
        state.pendingLoginOtp = false;
      })
      .addCase(login.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.error = null;
        if (action.payload.kind === 'requiresOtp') {
          state.isAuthenticated = false;
          state.pendingLoginOtp = true;
          state.loginToken = action.payload.loginToken;
          state.mfaToken = action.payload.mfaToken || null;
          state.rememberMe = action.payload.rememberMe;
          state.accessToken = null;
          state.refreshToken = null;
          state.user = null;
          state.role = null;
          state.otpLocked = false;
          state.otpExpired = false;
          state.otpRemainingAttempts = null;
          state.otpMessage = action.payload.message || null;
          state.pendingLoginIdentifier = action.payload.identifier || null;
          state.pendingLoginMethod = action.payload.method || null;
          return;
        }
        state.isAuthenticated = true;
        state.pendingLoginOtp = false;
        state.mfaToken = null;
        state.loginToken = action.payload.accessToken;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.user = action.payload.user;
        state.role = action.payload.role;
        state.rememberMe = action.payload.rememberMe;
        state.loginSessionId = action.payload.loginSessionId;
        state.pendingLoginIdentifier = null;
        state.pendingLoginMethod = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Login failed';
        state.isAuthenticated = false;
      })
      .addCase(verifyLoginOtp.pending, state => {
        state.status = 'loading';
        state.error = null;
        state.otpExpired = false;
      })
      .addCase(verifyLoginOtp.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.isAuthenticated = true;
        state.pendingLoginOtp = false;
        state.mfaToken = null;
        // Session JWT from API `loginToken` field
        state.loginToken = action.payload.accessToken;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.user = action.payload.user;
        state.role = action.payload.role;
        state.loginSessionId = action.payload.loginSessionId;
        state.otpLocked = false;
        state.otpExpired = false;
        state.otpRemainingAttempts = null;
        state.error = null;
        state.otpMessage = action.payload.message;
        state.pendingLoginIdentifier = null;
        state.pendingLoginMethod = null;
      })
      .addCase(verifyLoginOtp.rejected, (state, action) => {
        state.status = 'failed';
        const payload = action.payload as
          | {
              message?: string;
              remainingAttempts?: number | null;
              locked?: boolean;
              expired?: boolean;
            }
          | string
          | undefined;
        if (typeof payload === 'string') {
          state.error = payload;
          return;
        }
        state.error =
          typeof payload?.message === 'string' && payload.message
            ? payload.message
            : 'Invalid OTP';
        state.otpRemainingAttempts =
          payload?.remainingAttempts ?? state.otpRemainingAttempts;
        state.otpLocked = Boolean(payload?.locked);
        state.otpExpired = Boolean(payload?.expired);
        // Keep pendingLoginOtp so AuthNavigator stays on VerifyLoginOtp lock UI
      })
      .addCase(resendLoginOtp.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(resendLoginOtp.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.otpMessage = action.payload.message;
        state.loginToken = action.payload.loginToken;
        state.mfaToken = action.payload.mfaToken || state.mfaToken;
        state.otpExpired = false;
        state.otpLocked = false;
      })
      .addCase(resendLoginOtp.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Unable to resend OTP';
      })
      .addCase(forgotPassword.pending, state => {
        state.status = 'loading';
        state.error = null;
        state.otpMessage = null;
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.otpMessage = action.payload.message;
        state.resetMobile = action.payload.mobile;
        state.resetEmail = action.payload.email;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Unable to send OTP';
      })
      .addCase(verifyResetOtp.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(verifyResetOtp.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.otpMessage = action.payload.message;
        state.verifiedOtp = action.payload.otp;
        state.resetMobile = action.payload.mobile;
        state.resetEmail = action.payload.email;
      })
      .addCase(verifyResetOtp.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Invalid OTP';
      })
      .addCase(resendOtp.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(resendOtp.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.otpMessage = action.payload.message;
      })
      .addCase(resendOtp.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Unable to resend OTP';
      })
      .addCase(resetPassword.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, state => {
        state.status = 'succeeded';
        state.verifiedOtp = null;
        state.resetMobile = null;
        state.resetEmail = null;
        state.otpMessage = null;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Unable to reset password';
      })
      .addCase(changePassword.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(changePassword.fulfilled, state => {
        state.status = 'succeeded';
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Unable to change password';
      })
      .addCase(logout.fulfilled, state => {
        Object.assign(state, { ...initialState, hydrated: true });
      })
      .addCase(logout.rejected, state => {
        Object.assign(state, { ...initialState, hydrated: true });
      });
  },
});

export const {
  clearAuthError,
  clearOtpMessage,
  clearLoginOtpFlags,
  abandonLoginOtp,
  setCredentials,
  forceLogout,
} = authSlice.actions;
export default authSlice.reducer;
