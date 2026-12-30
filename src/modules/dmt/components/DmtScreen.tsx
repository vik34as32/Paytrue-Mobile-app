import React, { memo, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface DmtScreenProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onBack?: () => void;
  rightAction?: ReactNode;
  scrollable?: boolean;
  loading?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  footer?: ReactNode;
}

const DmtScreenComponent = ({
  title,
  subtitle,
  children,
  onBack,
  rightAction,
  scrollable = true,
  loading = false,
  contentStyle,
  footer,
}: DmtScreenProps) => {
  const insets = useSafeAreaInsets();

  const body = loading ? (
    <View style={styles.loader}>
      <ActivityIndicator size="large" color={Colors.dmtPrimary} />
      <Text style={styles.loaderText}>Please wait...</Text>
    </View>
  ) : (
    children
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.homeBackground} />
      <View style={styles.header}>
        <Pressable
          onPress={onBack}
          disabled={!onBack}
          style={[styles.backButton, !onBack && styles.backHidden]}
          hitSlop={10}>
          <Icon name="arrow-back" size={22} color={Colors.heading} />
        </Pressable>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        <View style={styles.right}>{rightAction}</View>
      </View>

      {scrollable ? (
        <KeyboardAwareScrollView
          enableOnAndroid
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + Spacing['2xl'] },
            contentStyle,
          ]}>
          {body}
        </KeyboardAwareScrollView>
      ) : (
        <View
          style={[
            styles.content,
            styles.flex,
            { paddingBottom: insets.bottom + Spacing.lg },
            contentStyle,
          ]}>
          {body}
        </View>
      )}

      {footer ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.md }]}>
          {footer}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.homeBackground,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  backHidden: {
    opacity: 0,
  },
  titleWrap: {
    flex: 1,
    marginHorizontal: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    marginTop: 2,
  },
  right: {
    minWidth: 40,
    alignItems: 'flex-end',
  },
  content: {
    paddingHorizontal: Spacing.lg,
    flexGrow: 1,
  },
  flex: {
    flex: 1,
  },
  loader: {
    flex: 1,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderText: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.body,
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
});

export const DmtScreen = memo(DmtScreenComponent);

export const DmtCard = memo(
  ({
    children,
    style,
  }: {
    children: ReactNode;
    style?: StyleProp<ViewStyle>;
  }) => <View style={[cardStyles.card, style]}>{children}</View>,
);

const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
});
