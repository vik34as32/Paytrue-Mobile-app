import React, { memo, useCallback, useRef } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { VirtualCard } from '@/modules/profile/components/VirtualCard';
import { useVirtualCard } from '@/modules/profile/hooks/useVirtualCard';
import type { ProfileStackParamList } from '@/modules/profile/navigation/types';
import { formatCardNumber } from '@/modules/profile/utils/profileDetails';
import { copyToClipboard } from '@/modules/dmt/utils/clipboard';
import { formatWallet } from '@/utils/profile';

type Props = NativeStackScreenProps<ProfileStackParamList, 'VirtualCard'>;

const VirtualCardScreenComponent = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const { card, loading, error, refresh } = useVirtualCard();
  const cardRef = useRef<View>(null);

  const onCopy = useCallback(async () => {
    if (!card?.cardNumber) {
      showToast('Card number unavailable', 'error');
      return;
    }
    try {
      const result = await copyToClipboard(card.cardNumber.replace(/\s/g, ''));
      showToast(
        result === 'copied' ? 'Card number copied' : 'Shared via sheet',
        'success',
      );
    } catch {
      showToast('Unable to copy card number', 'error');
    }
  }, [card]);

  const onShare = useCallback(async () => {
    if (!card) {
      return;
    }
    try {
      await Share.share({
        message: [
          'PayTrue Virtual Card',
          `Holder: ${card.cardHolderName || card.retailerName}`,
          `Card: ${formatCardNumber(card.cardNumber)}`,
          `Retailer ID: ${card.retailerId}`,
          `Balance: ${formatWallet(card.walletBalance)}`,
          `Expiry: ${card.expiry}`,
        ].join('\n'),
      });
    } catch {
      showToast('Unable to share card', 'error');
    }
  }, [card]);

  const onDownload = useCallback(async () => {
    // Screenshot capture package not installed — share card snapshot text for now.
    await onShare();
    showToast('Card details ready to save / share', 'info');
  }, [onShare]);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.homeBackground} />
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={Colors.heading}
          />
        </Pressable>
        <Text style={styles.title}>Virtual Card</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: Spacing.lg,
          paddingBottom: insets.bottom + Spacing['4xl'],
        }}
        showsVerticalScrollIndicator={false}>
        {loading ? (
          <ActivityIndicator color={Colors.primary} style={styles.loader} />
        ) : error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={refresh}>
              <Text style={styles.retry}>Retry</Text>
            </Pressable>
          </View>
        ) : card ? (
          <>
            <View ref={cardRef} collapsable={false}>
              <VirtualCard data={card} />
            </View>

            <Text style={styles.hint}>
              Use this card for retailer identification. Card number is issued
              with your MAIN wallet.
            </Text>

            <View style={styles.actions}>
              <Action
                icon="content-copy"
                label="Copy"
                onPress={onCopy}
              />
              <Action icon="share-variant" label="Share" onPress={onShare} />
              <Action
                icon="download"
                label="Download"
                onPress={onDownload}
              />
            </View>
          </>
        ) : (
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="credit-card-off-outline"
              size={40}
              color={Colors.tabInactive}
            />
            <Text style={styles.emptyTitle}>No virtual card yet</Text>
            <Text style={styles.emptySub}>
              Card details will appear once the backend issues your card number.
            </Text>
            <Pressable onPress={refresh}>
              <Text style={styles.retry}>Refresh</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const Action = ({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    android_ripple={{ color: 'rgba(247,95,12,0.1)' }}
    style={[styles.action, Shadow.soft]}>
    <MaterialCommunityIcons
      name={icon as 'content-copy'}
      size={20}
      color={Colors.primary}
    />
    <Text style={styles.actionLabel}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.homeBackground },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
  },
  spacer: { width: 24 },
  loader: { marginTop: Spacing['4xl'] },
  hint: {
    marginTop: Spacing.lg,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 20,
  },
  actions: {
    marginTop: Spacing.xl,
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  action: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.xs,
  },
  actionLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  errorText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.danger,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  retry: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.primary,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing['5xl'],
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
  },
  emptySub: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
});

export const VirtualCardScreen = memo(VirtualCardScreenComponent);
