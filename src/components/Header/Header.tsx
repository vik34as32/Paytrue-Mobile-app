import React, { memo } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

/**
 * Tight-cropped official PayTrue mark (315×315, no letterboxing).
 * Source: cropped from `paytrue-logo.png`.
 *
 * TODO: Swap for a transparent @2x/@3x SVG/PNG mark from brand kit when available
 * (place at `src/assets/images/paytrue-logo-mark.png`).
 */
const logoSource = require('../../assets/images/paytrue-logo-mark.png');

const LOGO_HEIGHT = 44;

interface HeaderProps {
  unreadCount?: number;
  userInitials?: string;
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

const HeaderComponent = ({
  unreadCount = 0,
  userInitials = 'R',
  onNotificationPress,
  onProfilePress,
}: HeaderProps) => {
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const compact = screenWidth < 360;
  const logoSize = compact ? 42 : LOGO_HEIGHT;
  const brandSize = compact ? FontSize['2xl'] : FontSize['3xl'];

  return (
    <LinearGradient
      colors={[Colors.darkBackground, Colors.darkBlue]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.container,
        { paddingTop: insets.top },
      ]}>
      <View style={styles.row}>
        <View style={styles.brand} accessibilityRole="header">
          <Image
            source={logoSource}
            style={{ width: logoSize, height: logoSize }}
            resizeMode="contain"
            accessibilityLabel="PayTrue logo"
          />
          <Text
            style={[styles.brandName, { fontSize: brandSize }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.85}>
            PayTrue
          </Text>
        </View>

        <View style={styles.rightActions}>
          <Pressable
            onPress={onNotificationPress}
            hitSlop={8}
            style={styles.iconButton}
            accessibilityLabel="Notifications">
            <View style={styles.actionChip}>
              <Icon name="notifications-outline" size={20} color={Colors.white} />
            </View>
            {unreadCount > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Text>
              </View>
            ) : null}
          </Pressable>

          <Pressable
            onPress={onProfilePress}
            style={styles.profileButton}
            accessibilityLabel="Profile menu">
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{userInitials}</Text>
            </View>
          </Pressable>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
  },
  brand: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: Spacing.md,
    minWidth: 0,
  },
  brandName: {
    marginLeft: 10,
    fontFamily: FontFamily.bold,
    color: Colors.white,
    letterSpacing: 0.4,
    includeFontPadding: false,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  iconButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionChip: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.badge,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: Colors.darkBackground,
  },
  badgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 9,
    color: Colors.white,
    lineHeight: 11,
  },
  profileButton: {
    marginLeft: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
});

export const Header = memo(HeaderComponent);
