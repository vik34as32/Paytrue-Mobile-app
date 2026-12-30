import React, { memo } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { TouchableRipple } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { QuickActionItem } from '@/types/home';

interface QuickActionProps {
  item: QuickActionItem;
  onPress?: (item: QuickActionItem) => void;
  width: number;
}

interface QuickActionRowProps {
  actions: QuickActionItem[];
  onPress?: (item: QuickActionItem) => void;
}

const QuickActionComponent = ({ item, onPress, width }: QuickActionProps) => (
  <TouchableRipple
    borderless
    rippleColor="rgba(37, 99, 235, 0.12)"
    onPress={() => onPress?.(item)}
    style={[styles.card, { width }]}>
    <View style={styles.content}>
      {item.isNew ? (
        <View style={styles.newBadge}>
          <Text style={styles.newBadgeText}>NEW</Text>
        </View>
      ) : null}
      <View style={[styles.iconWrap, { backgroundColor: item.backgroundColor }]}>
        <MaterialCommunityIcons
          name={item.icon as 'cash-plus'}
          size={22}
          color={item.color}
        />
      </View>
      <Text style={styles.label} numberOfLines={2}>
        {item.label}
      </Text>
    </View>
  </TouchableRipple>
);

const QuickActionRowComponent = ({ actions, onPress }: QuickActionRowProps) => {
  const { width: screenWidth } = useWindowDimensions();
  const horizontalPadding = Spacing.lg * 2;
  const gap = Spacing.sm;
  const columns = Math.min(4, Math.max(1, actions.length));
  const cardWidth =
    (screenWidth - horizontalPadding - gap * (columns - 1)) / columns;

  return (
    <View style={styles.row}>
      {actions.map(action => (
        <QuickAction
          key={action.id}
          item={action}
          width={cardWidth}
          onPress={onPress}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    columnGap: Spacing.sm,
    rowGap: Spacing.sm,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
  },
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.white,
    overflow: 'visible',
    ...Shadow.soft,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
    minHeight: 92,
    overflow: 'hidden',
    borderRadius: Radius.card,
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
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.heading,
    textAlign: 'center',
    lineHeight: 14,
  },
});

export const QuickAction = memo(QuickActionComponent);
export const QuickActionRow = memo(QuickActionRowComponent);
