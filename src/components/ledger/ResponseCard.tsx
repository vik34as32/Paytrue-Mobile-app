import React, { memo, useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { InfoRow } from '@/components/ledger/InfoRow';
import type { LedgerTheme } from '@/components/ledger/useLedgerTheme';
import { Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface ResponseCardProps {
  responseCode: string;
  responseMessage: string;
  remarks: string;
  theme: LedgerTheme;
}

const ResponseCardComponent = ({
  responseCode,
  responseMessage,
  remarks,
  theme,
}: ResponseCardProps) => {
  const [expanded, setExpanded] = useState(false);
  const rotation = useSharedValue(0);

  const toggle = useCallback(() => {
    setExpanded(prev => {
      const next = !prev;
      rotation.value = withTiming(next ? 1 : 0, { duration: 220 });
      return next;
    });
  }, [rotation]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value * 180}deg` }],
  }));

  return (
    <View
      style={[
        styles.card,
        Shadow.soft,
        {
          backgroundColor: theme.surfaceElevated,
          borderColor: theme.border,
        },
      ]}>
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.heading }]}>
            Response Details
          </Text>
          <Text style={[styles.subtitle, { color: theme.body }]}>
            API response, codes & remarks
          </Text>
        </View>
        <Animated.View style={chevronStyle}>
          <MaterialCommunityIcons
            name="chevron-down"
            size={22}
            color={theme.body}
          />
        </Animated.View>
      </Pressable>

      {expanded ? (
        <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(120)}>
          <InfoRow
            icon="code-tags"
            label="Response Code"
            value={responseCode}
            theme={theme}
            copyable
          />
          <InfoRow
            icon="message-text-outline"
            label="Response Message"
            value={responseMessage}
            theme={theme}
            copyable
          />
          <InfoRow
            icon="note-text-outline"
            label="Remarks"
            value={remarks}
            theme={theme}
            copyable
            last
          />
        </Animated.View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
});

export const ResponseCard = memo(ResponseCardComponent);
