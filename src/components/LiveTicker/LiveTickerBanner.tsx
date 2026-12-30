import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import {
  LIVE_TICKER_ITEMS,
  type LiveTickerItem,
} from '@/constants/liveTicker';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface LiveTickerBannerProps {
  items?: LiveTickerItem[];
  /** Pixels per second — higher = faster scroll */
  speed?: number;
}

const TickerRow = memo(
  ({
    items,
    onLayout,
  }: {
    items: LiveTickerItem[];
    onLayout?: (event: LayoutChangeEvent) => void;
  }) => (
    <View style={styles.row} onLayout={onLayout}>
      {items.map(item => (
        <View key={item.id} style={styles.item}>
          <MaterialCommunityIcons
            name={item.icon}
            size={14}
            color={item.color}
          />
          <Text style={styles.message} numberOfLines={1}>
            {item.message}
          </Text>
          <View style={styles.separator} />
        </View>
      ))}
    </View>
  ),
);

const LiveTickerBannerComponent = ({
  items = LIVE_TICKER_ITEMS,
  speed = 42,
}: LiveTickerBannerProps) => {
  const translateX = useSharedValue(0);
  const [contentWidth, setContentWidth] = useState(0);
  const tickerItems = useMemo(
    () => items.filter(item => item.message.trim().length > 0),
    [items],
  );

  const startMarquee = useCallback(
    (width: number) => {
      if (width <= 0) {
        return;
      }
      cancelAnimation(translateX);
      translateX.value = 0;
      const duration = Math.max(8000, (width / speed) * 1000);
      translateX.value = withRepeat(
        withTiming(-width, {
          duration,
          easing: Easing.linear,
        }),
        -1,
        false,
      );
    },
    [speed, translateX],
  );

  const onContentLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const width = Math.ceil(event.nativeEvent.layout.width);
      if (width > 0 && width !== contentWidth) {
        setContentWidth(width);
        startMarquee(width);
      }
    },
    [contentWidth, startMarquee],
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  useEffect(() => {
    return () => {
      cancelAnimation(translateX);
    };
  }, [translateX]);

  if (tickerItems.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrap} accessibilityRole="text">
      <View style={styles.track}>
        <View style={styles.marqueeClip}>
          <Animated.View style={[styles.marquee, animatedStyle]}>
            <TickerRow items={tickerItems} onLayout={onContentLayout} />
            {/* Duplicate for seamless loop */}
            <TickerRow
              items={tickerItems.map(item => ({
                ...item,
                id: `${item.id}-dup`,
              }))}
            />
          </Animated.View>
        </View>

        <LinearGradient
          colors={[Colors.authBlue, Colors.authBlue, 'rgba(31,107,255,0)']}
          locations={[0, 0.72, 1]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.liveBadge}>
          <MaterialCommunityIcons
            name="broadcast"
            size={13}
            color={Colors.white}
          />
          <Text style={styles.liveText}>LIVE</Text>
        </LinearGradient>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  track: {
    height: 36,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#E8EEF7',
    overflow: 'hidden',
    justifyContent: 'center',
    ...Shadow.soft,
  },
  marqueeClip: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    paddingLeft: 72,
  },
  marquee: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
    paddingRight: Spacing.md,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: Spacing.md,
    gap: 6,
  },
  message: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  separator: {
    width: 1,
    height: 14,
    backgroundColor: '#BFDBFE',
    marginLeft: Spacing.sm,
  },
  liveBadge: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    minWidth: 72,
    paddingLeft: 12,
    paddingRight: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    zIndex: 2,
  },
  liveText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: Colors.white,
    letterSpacing: 0.6,
  },
});

export const LiveTickerBanner = memo(LiveTickerBannerComponent);
