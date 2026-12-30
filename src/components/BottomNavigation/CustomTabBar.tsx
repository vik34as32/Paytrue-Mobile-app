import React, { memo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { FontFamily } from '@/constants/typography';

const FAB_SIZE = 58;
const FAB_LIFT = 22;
const DOCK_RADIUS = 22;

const TAB_META: Record<
  string,
  { label: string; icon: string; iconFocused: string }
> = {
  Home: {
    label: 'Home',
    icon: 'home-outline',
    iconFocused: 'home',
  },
  Services: {
    label: 'Services',
    icon: 'view-grid-outline',
    iconFocused: 'view-grid',
  },
  ScanPay: {
    label: 'Scan',
    icon: 'qrcode-scan',
    iconFocused: 'qrcode-scan',
  },
  History: {
    label: 'History',
    icon: 'clock-outline',
    iconFocused: 'clock',
  },
  Profile: {
    label: 'Profile',
    icon: 'account-outline',
    iconFocused: 'account',
  },
};

const CustomTabBarComponent = ({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) => {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 10);

  return (
    <View style={[styles.wrapper, { paddingBottom: bottomPad }]}>
      <View style={styles.hairline} />
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const { options } = descriptors[route.key];
          const meta = TAB_META[route.name] ?? {
            label: route.name,
            icon: 'circle-outline',
            iconFocused: 'circle',
          };

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          if (route.name === 'ScanPay') {
            return (
              <View key={route.key} style={styles.centerSlot}>
                <Pressable
                  onPress={onPress}
                  accessibilityRole="button"
                  accessibilityState={focused ? { selected: true } : {}}
                  accessibilityLabel={
                    options.tabBarAccessibilityLabel || 'Scan and Pay'
                  }
                  style={({ pressed }) => [
                    styles.fabPressable,
                    pressed && styles.fabPressed,
                  ]}>
                  <LinearGradient
                    colors={
                      focused
                        ? [Colors.primary, Colors.primaryDark]
                        : [Colors.primary, Colors.secondary]
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.fab}>
                    <MaterialCommunityIcons
                      name="qrcode-scan"
                      size={26}
                      color={Colors.white}
                    />
                  </LinearGradient>
                </Pressable>
                <Text
                  style={[
                    styles.centerLabel,
                    focused && styles.labelFocused,
                  ]}>
                  {meta.label}
                </Text>
              </View>
            );
          }

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={({ pressed }) => [styles.tab, pressed && styles.tabPressed]}
              accessibilityRole="button"
              accessibilityState={focused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel || meta.label}>
              <View style={[styles.iconWell, focused && styles.iconWellFocused]}>
                <MaterialCommunityIcons
                  name={focused ? meta.iconFocused : meta.icon}
                  size={22}
                  color={focused ? Colors.primary : Colors.tabInactive}
                />
              </View>
              <Text style={[styles.label, focused && styles.labelFocused]}>
                {meta.label}
              </Text>
              <View style={[styles.indicator, focused && styles.indicatorOn]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: DOCK_RADIUS,
    borderTopRightRadius: DOCK_RADIUS,
    paddingTop: FAB_LIFT,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.1,
        shadowRadius: 16,
      },
      android: {
        elevation: 18,
      },
    }),
  },
  hairline: {
    position: 'absolute',
    top: FAB_LIFT,
    left: 24,
    right: 24,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(15, 23, 42, 0.06)',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    minHeight: 62,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 2,
    minHeight: 58,
  },
  tabPressed: {
    opacity: 0.72,
  },
  iconWell: {
    width: 40,
    height: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWellFocused: {
    backgroundColor: 'rgba(247, 95, 12, 0.12)',
  },
  label: {
    marginTop: 1,
    fontFamily: FontFamily.medium,
    fontSize: 11,
    letterSpacing: 0.15,
    color: Colors.tabInactive,
    includeFontPadding: false,
  },
  labelFocused: {
    color: Colors.primary,
    fontFamily: FontFamily.semiBold,
  },
  indicator: {
    marginTop: 4,
    width: 12,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'transparent',
  },
  indicatorOn: {
    backgroundColor: Colors.primary,
  },
  centerSlot: {
    flex: 1.15,
    alignItems: 'center',
    marginTop: -FAB_LIFT,
    paddingBottom: 2,
  },
  fabPressable: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  fabPressed: {
    transform: [{ scale: 0.96 }],
  },
  fab: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: Colors.white,
  },
  centerLabel: {
    marginTop: 6,
    fontFamily: FontFamily.medium,
    fontSize: 11,
    letterSpacing: 0.15,
    color: Colors.tabInactive,
    includeFontPadding: false,
  },
});

export const CustomTabBar = memo(CustomTabBarComponent);
