import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ProfileEditSchema } from '@/screens/Profile/EditProfile/validation/profile.schema';

const DRAFT_KEY = '@paytrue/edit_profile_draft';

export const editProfileDraftStorage = {
  async save(values: ProfileEditSchema): Promise<void> {
    await AsyncStorage.setItem(DRAFT_KEY, JSON.stringify(values));
  },

  async load(): Promise<Partial<ProfileEditSchema> | null> {
    const raw = await AsyncStorage.getItem(DRAFT_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as Partial<ProfileEditSchema>;
    } catch {
      return null;
    }
  },

  async clear(): Promise<void> {
    await AsyncStorage.removeItem(DRAFT_KEY);
  },
};
