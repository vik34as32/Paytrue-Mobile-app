import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { ServiceItem } from '@/types/home';

interface ServiceCardProps {
  item: ServiceItem;
  width: number;
  onPress?: (item: ServiceItem) => void;
}

const renderIcon = (item: ServiceItem) => {
  const size = 22;
  if (item.iconFamily === 'Ionicons') {
    return <Ionicons name={item.icon} size={size} color={item.color} />;
  }
  if (item.iconFamily === 'FontAwesome5') {
    return <FontAwesome5 name={item.icon} size={18} color={item.color} />;
  }
  return (
    <MaterialCommunityIcons name={item.icon} size={size} color={item.color} />
  );
};

const ServiceCardComponent = ({ item, width, onPress }: ServiceCardProps) => {
  const comingSoon = item.isEnabled === false || item.locked === true;
  const securityLocked = item.securityLocked === true;
  const dimmed = comingSoon || securityLocked;
  const badgeLabel = item.badge || (item.isNew ? 'NEW' : undefined);
  const title = item.title || item.name;

  return (
    <TouchableRipple
      borderless
      rippleColor="rgba(247, 95, 12, 0.12)"
      onPress={() => onPress?.(item)}
      disabled={securityLocked}
      style={[
        styles.card,
        { width },
        dimmed ? styles.cardLocked : null,
        securityLocked ? styles.cardSecurityLocked : null,
      ]}>
      <View style={styles.content}>
        {comingSoon || securityLocked ? (
          <View style={styles.lockBadge} accessibilityLabel="Locked service">
            <MaterialCommunityIcons
              name="lock"
              size={11}
              color={Colors.white}
            />
          </View>
        ) : badgeLabel ? (
          <View style={styles.newBadge}>
            <Text style={styles.newBadgeText}>{badgeLabel}</Text>
          </View>
        ) : null}
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: securityLocked
                ? '#E5E7EB'
                : item.backgroundColor,
            },
          ]}>
          {renderIcon(
            securityLocked
              ? { ...item, color: Colors.body, backgroundColor: '#E5E7EB' }
              : item,
          )}
        </View>
        <Text
          style={[styles.name, securityLocked ? styles.nameLocked : null]}
          numberOfLines={2}>
          {title}
        </Text>
      </View>
    </TouchableRipple>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    marginBottom: Spacing.md,
    overflow: 'visible',
    ...Shadow.soft,
  },
  cardLocked: {
    opacity: 0.65,
  },
  cardSecurityLocked: {
    backgroundColor: '#E5E7EB',
    opacity: 1,
  },
  nameLocked: {
    color: Colors.body,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
    minHeight: 96,
    overflow: 'hidden',
    borderRadius: Radius.card,
  },
  lockBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.heading,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  newBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: Colors.badge,
    borderRadius: 5,
    paddingHorizontal: 4,
    paddingVertical: 1,
    zIndex: 2,
  },
  newBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 7,
    color: Colors.white,
    letterSpacing: 0.3,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  name: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.heading,
    textAlign: 'center',
    lineHeight: 14,
  },
});

export const ServiceCard = memo(ServiceCardComponent);
