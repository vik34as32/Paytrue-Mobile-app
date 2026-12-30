import React, { memo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { MerchantBioGate } from '@/services/merchantBiometric.service';

interface KycCardProps {
  gate: MerchantBioGate;
  statusLabel: string;
  message?: string;
  loading?: boolean;
  onRefresh?: () => void;
  onCompleteBiometric?: () => void;
}

const copyForGate = (gate: MerchantBioGate, message?: string) => {
  switch (gate) {
    case 'approved':
      return {
        title: 'Biometric Approved',
        subtitle: 'AEPS, DMT and cash services are enabled for this outlet.',
        tone: 'success' as const,
        icon: 'check-decagram' as const,
        cta: null as string | null,
      };
    case 'approval_pending':
      return {
        title: 'Approval Pending',
        subtitle:
          message ||
          'Biometric submitted. Please wait while your KYC is under review. DMT and AEPS stay locked until approval.',
        tone: 'warning' as const,
        icon: 'clock-outline' as const,
        cta: null as string | null,
      };
    case 'needs_outlet_register':
      return {
        title: 'Outlet Registration Required',
        subtitle:
          message ||
          'Register this outlet with InstantPay OTP, then complete fingerprint biometric to unlock AEPS.',
        tone: 'danger' as const,
        icon: 'store-plus-outline' as const,
        cta: 'Register Outlet',
      };
    case 'needs_biometric':
      return {
        title: 'Biometric KYC Required',
        subtitle:
          message ||
          'Complete Morpho / Mantra biometric to unlock AEPS and DMT services.',
        tone: 'danger' as const,
        icon: 'fingerprint' as const,
        cta: 'Complete Biometric',
      };
    default:
      return {
        title: 'Biometric Status',
        subtitle: message || 'Unable to confirm biometric status. Please refresh.',
        tone: 'neutral' as const,
        icon: 'shield-alert-outline' as const,
        cta: 'Complete Biometric',
      };
  }
};

const KycCardComponent = ({
  gate,
  statusLabel,
  message,
  loading,
  onRefresh,
  onCompleteBiometric,
}: KycCardProps) => {
  const copy = copyForGate(gate, message);
  const isApproved = gate === 'approved';

  const palette =
    copy.tone === 'success'
      ? {
          bg: Colors.secureBg,
          border: '#A7F3D0',
          iconBg: '#059669',
          title: '#047857',
          body: '#0F766E',
        }
      : copy.tone === 'warning'
        ? {
            bg: '#FFFBEB',
            border: '#FDE68A',
            iconBg: '#D97706',
            title: '#92400E',
            body: '#B45309',
          }
        : copy.tone === 'danger'
          ? {
              bg: '#FFF7ED',
              border: '#FED7AA',
              iconBg: Colors.primary,
              title: Colors.heading,
              body: Colors.body,
            }
          : {
              bg: Colors.white,
              border: Colors.border,
              iconBg: Colors.body,
              title: Colors.heading,
              body: Colors.body,
            };

  if (isApproved) {
    return (
      <View
        style={[
          styles.card,
          styles.approvedCard,
          { backgroundColor: palette.bg, borderColor: palette.border },
        ]}>
        <View style={styles.approvedLeft}>
          <View style={[styles.iconWrap, { backgroundColor: palette.iconBg }]}>
            <MaterialCommunityIcons
              name={copy.icon}
              size={22}
              color={Colors.white}
            />
          </View>
          <View style={styles.copy}>
            <Text style={[styles.title, { color: palette.title }]}>
              {copy.title}
            </Text>
            <Text style={[styles.subtitle, { color: palette.body }]}>
              {copy.subtitle}
            </Text>
          </View>
        </View>

        <View style={styles.approvedRight}>
          <View style={styles.statusChip}>
            <MaterialCommunityIcons
              name="shield-check-outline"
              size={15}
              color={palette.title}
            />
            <Text style={[styles.statusText, { color: palette.title }]}>
              Status: {(statusLabel || 'APPROVED').toUpperCase()}
            </Text>
          </View>
          <Pressable
            style={styles.refreshBtn}
            onPress={onRefresh}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Refresh biometric status">
            {loading ? (
              <ActivityIndicator size="small" color={Colors.heading} />
            ) : (
              <>
                <MaterialCommunityIcons
                  name="refresh"
                  size={16}
                  color={Colors.heading}
                />
                <Text style={styles.refreshText}>Refresh Status</Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}>
      <View style={styles.topRow}>
        <View style={[styles.iconWrap, { backgroundColor: palette.iconBg }]}>
          <MaterialCommunityIcons
            name={copy.icon}
            size={22}
            color={Colors.white}
          />
        </View>
        <View style={styles.copy}>
          <Text style={[styles.title, { color: palette.title }]}>
            {copy.title}
          </Text>
          <Text style={[styles.subtitle, { color: palette.body }]}>
            {copy.subtitle}
          </Text>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.statusChip}>
          <MaterialCommunityIcons
            name="shield-check-outline"
            size={16}
            color={palette.title}
          />
          <Text style={[styles.statusText, { color: palette.title }]}>
            Status: {(statusLabel || 'UNKNOWN').toUpperCase()}
          </Text>
        </View>

        <View style={styles.actions}>
          {copy.cta ? (
            <Pressable
              style={styles.primaryBtn}
              onPress={onCompleteBiometric}
              disabled={loading}>
              <MaterialCommunityIcons
                name="fingerprint"
                size={16}
                color={Colors.white}
              />
              <Text style={styles.primaryBtnText}>{copy.cta}</Text>
            </Pressable>
          ) : null}
          <Pressable
            style={styles.refreshBtn}
            onPress={onRefresh}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator size="small" color={Colors.heading} />
            ) : (
              <>
                <MaterialCommunityIcons
                  name="refresh"
                  size={16}
                  color={Colors.heading}
                />
                <Text style={styles.refreshText}>Refresh Status</Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    borderWidth: 1,
    ...Shadow.soft,
  },
  approvedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  approvedLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    minWidth: 0,
  },
  approvedRight: {
    alignItems: 'flex-end',
    gap: Spacing.sm,
    flexShrink: 0,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    marginBottom: Spacing.xs,
    lineHeight: 20,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: 18,
  },
  bottomRow: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    letterSpacing: 0.3,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 40,
  },
  primaryBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 40,
  },
  refreshText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
});

export const KycCard = memo(KycCardComponent);
