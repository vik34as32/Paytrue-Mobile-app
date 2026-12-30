import { StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';

export const homeStyles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.homeBackground,
  },
  scrollContent: {
    paddingBottom: Spacing['6xl'] + Spacing.lg,
  },
  content: {
    flexGrow: 1,
  },
});
