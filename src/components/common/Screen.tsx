import React, { memo, type ReactNode } from 'react';
import {
  StatusBar,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Layout, Spacing } from '@/constants/spacing';

interface ScreenProps {
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  withGradientDecoration?: boolean;
}

const ScreenComponent = ({
  children,
  contentContainerStyle,
  withGradientDecoration = true,
}: ScreenProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      {withGradientDecoration ? (
        <LinearGradient
          colors={[Colors.softBlueDeep, Colors.softBlue, 'rgba(255,255,255,0)']}
          start={{ x: 1, y: 0 }}
          end={{ x: 0.2, y: 1 }}
          style={styles.gradientBlob}
          pointerEvents="none"
        />
      ) : null}

      <KeyboardAwareScrollView
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + Spacing.lg,
            paddingBottom: insets.bottom + Spacing['2xl'],
          },
          contentContainerStyle,
        ]}>
        {children}
      </KeyboardAwareScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  gradientBlob: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 260,
    height: 260,
    borderRadius: 180,
    opacity: 0.55,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Layout.screenPadding,
  },
});

export const Screen = memo(ScreenComponent);
