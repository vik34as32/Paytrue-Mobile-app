import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from '@/navigation/types';

/**
 * App-wide navigation ref — safe for Modal / provider trees that sit
 * beside navigators but still need to reset to Home.
 */
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export const resetToHome = () => {
  if (!navigationRef.isReady()) {
    return;
  }
  navigationRef.reset({
    index: 0,
    routes: [{ name: 'Home' }],
  });
};
