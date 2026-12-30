import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { profileService } from '@/services/profile.service';
import type { AuthUser } from '@/types/api';
import { getErrorMessage } from '@/utils/error';
import { storage } from '@/utils/storage';
import { logout } from '@/redux/slices/authSlice';

/** Skip duplicate network hits within this window unless force=true */
export const PROFILE_CACHE_TTL_MS = 60_000;

interface ProfileState {
  profile: AuthUser | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  lastFetchedAt: number | null;
}

const initialState: ProfileState = {
  profile: null,
  status: 'idle',
  error: null,
  lastFetchedAt: null,
};

type FetchProfileArg = { force?: boolean } | undefined;

export const fetchProfile = createAsyncThunk(
  'profile/fetch',
  async (_arg: FetchProfileArg, { rejectWithValue }) => {
    try {
      const response = await profileService.getProfile();
      if (!response.data?.success || !response.data.data) {
        return rejectWithValue(
          response.data?.message || 'Unable to load profile',
        );
      }
      const profile = response.data.data;
      await storage.setProfile(profile);
      return profile;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Unable to load profile'));
    }
  },
  {
    condition: (arg, { getState }) => {
      const state = (getState() as { profile: ProfileState }).profile;
      // Never pile concurrent profile requests
      if (state.status === 'loading') {
        return false;
      }
      const force = arg?.force === true;
      if (force) {
        return true;
      }
      // Serve Redux cache — avoid hammering /auth/profile after login
      if (
        state.profile &&
        state.lastFetchedAt &&
        Date.now() - state.lastFetchedAt < PROFILE_CACHE_TTL_MS
      ) {
        return false;
      }
      return true;
    },
  },
);

export const hydrateProfile = createAsyncThunk('profile/hydrate', async () => {
  return storage.getProfile();
});

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    clearProfileError(state) {
      state.error = null;
    },
    clearProfile(state) {
      state.profile = null;
      state.status = 'idle';
      state.error = null;
      state.lastFetchedAt = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateProfile.fulfilled, (state, action) => {
        if (action.payload) {
          state.profile = action.payload;
        }
      })
      .addCase(fetchProfile.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.profile = action.payload;
        state.lastFetchedAt = Date.now();
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        // Aborted / condition skip — keep existing profile
        if (action.meta.aborted || action.meta.condition) {
          if (state.profile) {
            state.status = 'succeeded';
          }
          return;
        }
        state.status = 'failed';
        state.error = (action.payload as string) || 'Unable to load profile';
      })
      .addCase(logout.fulfilled, state => {
        state.profile = null;
        state.status = 'idle';
        state.error = null;
        state.lastFetchedAt = null;
      })
      .addCase(logout.rejected, state => {
        state.profile = null;
        state.status = 'idle';
        state.error = null;
        state.lastFetchedAt = null;
      });
  },
});

export const { clearProfileError, clearProfile } = profileSlice.actions;
export default profileSlice.reducer;
