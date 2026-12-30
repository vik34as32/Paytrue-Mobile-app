import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { serviceMasterApi } from '@/services/serviceMaster.api';
import { ServiceManager } from '@/services/serviceManager';
import type { ServiceMasterItem } from '@/types/serviceMaster';
import { getErrorMessage } from '@/utils/error';
import { storage } from '@/utils/storage';

interface ServiceMasterState {
  services: ServiceMasterItem[];
  subServices: ServiceMasterItem[];
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
  hydrated: boolean;
}

const initialState: ServiceMasterState = {
  services: [],
  subServices: [],
  loading: false,
  error: null,
  lastUpdated: null,
  hydrated: false,
};

const syncServiceRegistry = (
  services: ServiceMasterItem[],
  subServices: ServiceMasterItem[],
  lastUpdated: string | null = null,
) => {
  ServiceManager.setCatalog(services, subServices, lastUpdated);
};

export const hydrateServiceMaster = createAsyncThunk(
  'serviceMaster/hydrate',
  async () => {
    const cached = await storage.getServiceMaster();
    if (!cached) {
      return null;
    }
    syncServiceRegistry(
      cached.services,
      cached.subServices,
      cached.lastUpdated,
    );
    return cached;
  },
);

export const fetchServiceMaster = createAsyncThunk(
  'serviceMaster/fetch',
  async (force: boolean | undefined, { getState, rejectWithValue }) => {
    try {
      const state = getState() as {
        serviceMaster: ServiceMasterState;
      };
      if (
        !force &&
        state.serviceMaster.services.length > 0 &&
        state.serviceMaster.lastUpdated
      ) {
        syncServiceRegistry(
          state.serviceMaster.services,
          state.serviceMaster.subServices,
          state.serviceMaster.lastUpdated,
        );
        return {
          services: state.serviceMaster.services,
          subServices: state.serviceMaster.subServices,
          lastUpdated: state.serviceMaster.lastUpdated,
          fromCache: true,
        };
      }

      const data = await serviceMasterApi.fetchForRetailer();
      const lastUpdated = new Date().toISOString();
      await storage.setServiceMaster({
        services: data.services,
        subServices: data.subServices,
        lastUpdated,
      });
      syncServiceRegistry(data.services, data.subServices, lastUpdated);
      return {
        services: data.services,
        subServices: data.subServices,
        lastUpdated,
        fromCache: false,
      };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Unable to load Service Master'),
      );
    }
  },
);

const serviceMasterSlice = createSlice({
  name: 'serviceMaster',
  initialState,
  reducers: {
    clearServiceMaster(state) {
      state.services = [];
      state.subServices = [];
      state.error = null;
      state.lastUpdated = null;
      state.hydrated = true;
      ServiceManager.clearCatalog();
      void storage.clearServiceMaster();
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateServiceMaster.fulfilled, (state, action) => {
        state.hydrated = true;
        if (!action.payload) {
          return;
        }
        state.services = action.payload.services;
        state.subServices = action.payload.subServices;
        state.lastUpdated = action.payload.lastUpdated;
        syncServiceRegistry(
          action.payload.services,
          action.payload.subServices,
          action.payload.lastUpdated,
        );
      })
      .addCase(hydrateServiceMaster.rejected, state => {
        state.hydrated = true;
      })
      .addCase(fetchServiceMaster.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchServiceMaster.fulfilled, (state, action) => {
        state.loading = false;
        state.services = action.payload.services;
        state.subServices = action.payload.subServices;
        state.lastUpdated = action.payload.lastUpdated;
        state.hydrated = true;
      })
      .addCase(fetchServiceMaster.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || 'Unable to load Service Master';
        state.hydrated = true;
      });
  },
});

export const { clearServiceMaster } = serviceMasterSlice.actions;
export default serviceMasterSlice.reducer;
