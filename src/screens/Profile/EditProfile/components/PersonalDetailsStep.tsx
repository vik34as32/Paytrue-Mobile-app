import React, { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Controller, type Control, type FieldErrors } from 'react-hook-form';
import { Input } from '@/components/common/Input';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { RetailerProfileView } from '@/modules/profile/types/profileView.types';
import { DocumentUploadCard } from '@/screens/Profile/EditProfile/components/DocumentUploadCard';
import type { ProfileEditSchema } from '@/screens/Profile/EditProfile/validation/profile.schema';

interface PersonalDetailsStepProps {
  theme: ProfileUiTheme;
  view: RetailerProfileView;
  control: Control<ProfileEditSchema>;
  errors: FieldErrors<ProfileEditSchema>;
  profileImageUri?: string;
  onImageChange: (image: { uri: string } | null) => void;
}

const PersonalDetailsStepComponent = ({
  theme,
  view,
  control,
  errors,
  profileImageUri,
  onImageChange,
}: PersonalDetailsStepProps) => (
  <View>
    <LinearGradient
      colors={theme.hero}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.hero, Shadow.soft]}>
      {profileImageUri || view.header.profileImage ? (
        <Image
          source={{ uri: profileImageUri || view.header.profileImage }}
          style={styles.avatar}
        />
      ) : (
        <View style={styles.avatarFallback}>
          <Text style={styles.initials}>
            {view.header.fullName.slice(0, 2).toUpperCase()}
          </Text>
        </View>
      )}
      <View style={styles.heroCopy}>
        <Text style={styles.name} numberOfLines={1}>
          {view.header.fullName}
        </Text>
        <Text style={styles.id}>ID · {view.header.retailerCode}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{view.header.status}</Text>
        </View>
      </View>
    </LinearGradient>

    <View
      style={[
        styles.card,
        Shadow.soft,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}>
      <Controller
        control={control}
        name="firstName"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="First Name"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.firstName?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="lastName"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Last Name"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.lastName?.message}
          />
        )}
      />

      <ReadOnly
        theme={theme}
        label="Email"
        value={view.personal.email}
        verified={view.header.emailVerified}
      />
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Update Email"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email?.message}
          />
        )}
      />

      <ReadOnly
        theme={theme}
        label="Mobile Number"
        value={view.personal.mobile}
        verified={view.header.mobileVerified}
      />
      <Controller
        control={control}
        name="alternateMobile"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Alternate Mobile"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            keyboardType="phone-pad"
            maxLength={10}
            error={errors.alternateMobile?.message}
          />
        )}
      />

      <ReadOnly theme={theme} label="Gender" value={view.personal.gender} />
      <ReadOnly
        theme={theme}
        label="Date of Birth"
        value={view.personal.dateOfBirth}
      />
    </View>

    <DocumentUploadCard
      label="Profile Photo"
      hint="Camera or gallery · square crop + compress"
      uri={profileImageUri}
      theme={theme}
      aspectHint="square"
      onChange={onImageChange}
      status={profileImageUri ? 'uploaded' : 'idle'}
    />
  </View>
);

const ReadOnly = ({
  label,
  value,
  theme,
  verified,
}: {
  label: string;
  value: string;
  theme: ProfileUiTheme;
  verified?: boolean;
}) => (
  <View style={[styles.readOnly, { backgroundColor: theme.muted }]}>
    <View style={styles.readRow}>
      <Text style={[styles.readLabel, { color: theme.body }]}>{label}</Text>
      {verified ? (
        <Text style={[styles.verified, { color: theme.success }]}>Verified</Text>
      ) : null}
    </View>
    <Text style={[styles.readValue, { color: theme.heading }]}>
      {value || '—'}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  hero: {
    borderRadius: 24,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.85)',
  },
  avatarFallback: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: '#FFF',
  },
  heroCopy: { flex: 1, marginLeft: Spacing.md },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: '#FFF',
  },
  id: {
    marginTop: 2,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
  },
  badge: {
    alignSelf: 'flex-start',
    marginTop: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  badgeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: '#FFF',
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  readOnly: {
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  readRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  readLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  verified: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
  },
  readValue: {
    marginTop: 4,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
  },
});

export const PersonalDetailsStep = memo(PersonalDetailsStepComponent);
