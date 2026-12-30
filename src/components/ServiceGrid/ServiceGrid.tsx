import React, { memo, useCallback, useMemo } from 'react';
import {
  FlatList,
  StyleSheet,
  View,
  useWindowDimensions,
  type ListRenderItem,
} from 'react-native';
import { SectionHeader } from '@/components/common/SectionHeader';
import { ServiceCard } from '@/components/ServiceGrid/ServiceCard';
import { Spacing } from '@/constants/spacing';
import type { ServiceItem } from '@/types/home';

interface ServiceGridProps {
  services: ServiceItem[];
  onServicePress?: (item: ServiceItem) => void;
  onViewAllPress?: () => void;
}

const COLUMNS = 4;

const ServiceGridComponent = ({
  services,
  onServicePress,
  onViewAllPress,
}: ServiceGridProps) => {
  const { width: screenWidth } = useWindowDimensions();

  const cardWidth = useMemo(() => {
    const horizontalPadding = Spacing.lg * 2;
    const gap = Spacing.sm;
    return (screenWidth - horizontalPadding - gap * (COLUMNS - 1)) / COLUMNS;
  }, [screenWidth]);

  const renderItem = useCallback<ListRenderItem<ServiceItem>>(
    ({ item }) => (
      <ServiceCard item={item} width={cardWidth} onPress={onServicePress} />
    ),
    [cardWidth, onServicePress],
  );

  return (
    <View style={styles.container}>
      <SectionHeader
        title="Popular Services"
        actionLabel="View All"
        onActionPress={onViewAllPress}
      />
      <FlatList
        data={services}
        keyExtractor={item => item.id}
        numColumns={COLUMNS}
        scrollEnabled={false}
        renderItem={renderItem}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.xl,
    marginHorizontal: Spacing.lg,
  },
  list: {
    paddingBottom: Spacing.xs,
  },
  row: {
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
});

export const ServiceGrid = memo(ServiceGridComponent);
