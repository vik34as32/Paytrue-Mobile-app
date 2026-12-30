import React, { memo } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button } from '@/components/common/Button';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { showToast } from '@/components/common/AppToast';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface LocationCardProps {
  theme: ProfileUiTheme;
  latitude: string;
  longitude: string;
  accuracy: string;
  permission: string;
  loading?: boolean;
  onRefresh: () => void;
}

const LocationCardComponent = ({
  theme,
  latitude,
  longitude,
  accuracy,
  permission,
  loading,
  onRefresh,
}: LocationCardProps) => {
  const openMaps = async () => {
    if (!latitude || !longitude) {
      showToast('Location not available', 'info');
      return;
    }
    const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
    try {
      await Linking.openURL(url);
    } catch {
      showToast('Unable to open Google Maps', 'error');
    }
  };

  return (
    <View
      style={[
        styles.card,
        Shadow.soft,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}>
      <Text style={[styles.title, { color: theme.heading }]}>GPS Location</Text>
      <Text style={[styles.subtitle, { color: theme.body }]}>
        Shown for outlet verification. Not sent unless already supported by API.
      </Text>

      <Row theme={theme} label="Current Latitude" value={latitude || '—'} />
      <Row theme={theme} label="Current Longitude" value={longitude || '—'} />
      <Row theme={theme} label="Location Accuracy" value={accuracy || '—'} />
      <Row theme={theme} label="Permission Status" value={permission || '—'} />

      <View style={[styles.mapPreview, { backgroundColor: theme.muted }]}>
        <MaterialCommunityIcons
          name="map-outline"
          size={28}
          color={theme.primary}
        />
        <Text style={[styles.mapText, { color: theme.body }]}>
          {latitude && longitude
            ? `${latitude}, ${longitude}`
            : 'Map preview unavailable'}
        </Text>
      </View>

      <Button
        title="Refresh Current Location"
        onPress={onRefresh}
        loading={loading}
        showArrow={false}
        style={styles.btn}
      />
      <Pressable
        onPress={() => void openMaps()}
        style={[styles.linkBtn, { backgroundColor: theme.muted }]}>
        <MaterialCommunityIcons
          name="google-maps"
          size={18}
          color={theme.primary}
        />
        <Text style={[styles.linkText, { color: theme.heading }]}>
          Open Google Maps
        </Text>
      </Pressable>
    </View>
  );
};

const Row = ({
  label,
  value,
  theme,
}: {
  label: string;
  value: string;
  theme: ProfileUiTheme;
}) => (
  <View style={styles.row}>
    <Text style={[styles.rowLabel, { color: theme.body }]}>{label}</Text>
    <Text style={[styles.rowValue, { color: theme.heading }]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
  },
  subtitle: {
    marginTop: 4,
    marginBottom: Spacing.md,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  rowLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
  },
  rowValue: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
  },
  mapPreview: {
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
    borderRadius: Radius.xl,
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  mapText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  btn: { borderRadius: 16, marginBottom: Spacing.sm },
  linkBtn: {
    borderRadius: 16,
    paddingVertical: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  linkText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
  },
});

export const LocationCard = memo(LocationCardComponent);
