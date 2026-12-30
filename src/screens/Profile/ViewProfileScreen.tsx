import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BankDetailsCard,
  BottomActions,
  BusinessCard,
  DocumentPreviewModal,
  EmptyState,
  InfoCard,
  KycDocumentsCard,
  LoadingSkeleton,
  ProfileHeader,
  ProfileHeroCard,
  SecuritySection,
  StatsGrid,
  SupportCard,
  useProfileUiTheme,
  type ProfileSupportAction,
} from '@/components/profile';
import type { ProfileInfoRowData } from '@/components/profile/InfoRow';
import { showToast } from '@/components/common/AppToast';
import { Spacing } from '@/constants/spacing';
import { useMpinStatus } from '@/modules/mpin';
import { useRetailerProfile } from '@/modules/profile/hooks/useRetailerProfile';
import type { ProfileStackParamList } from '@/modules/profile/navigation/types';
import type { ProfileDocument } from '@/modules/profile/types/profileView.types';

type Props = NativeStackScreenProps<ProfileStackParamList, 'ViewProfile'>;

const ViewProfileScreenComponent = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const { data: mpinStatus } = useMpinStatus(true);
  const theme = useProfileUiTheme();
  const { view, isLoading, isFetching, isError, error, refresh } =
    useRetailerProfile();

  const [previewDocs, setPreviewDocs] = useState<ProfileDocument[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);

  const personalRows = useMemo<ProfileInfoRowData[]>(() => {
    if (!view) {
      return [];
    }
    const p = view.personal;
    return [
      { id: 'name', icon: 'account', label: 'Name', value: p.fullName },
      {
        id: 'email',
        icon: 'email-outline',
        label: 'Email',
        value: p.email,
        copyable: true,
      },
      {
        id: 'mobile',
        icon: 'cellphone',
        label: 'Mobile',
        value: p.mobile,
        copyable: true,
      },
      {
        id: 'alt',
        icon: 'phone-outline',
        label: 'Alternate Mobile',
        value: p.alternateMobile,
        copyable: true,
      },
      {
        id: 'dob',
        icon: 'cake-variant-outline',
        label: 'Date of Birth',
        value: p.dateOfBirth,
      },
      {
        id: 'gender',
        icon: 'gender-male-female',
        label: 'Gender',
        value: p.gender,
      },
      {
        id: 'address',
        icon: 'map-marker-outline',
        label: 'Address',
        value: p.address,
      },
      { id: 'state', icon: 'map', label: 'State', value: p.state },
      {
        id: 'district',
        icon: 'map-outline',
        label: 'District',
        value: p.district,
      },
      { id: 'city', icon: 'city', label: 'City', value: p.city },
      {
        id: 'pin',
        icon: 'mailbox',
        label: 'Pincode',
        value: p.pincode,
        copyable: true,
      },
    ];
  }, [view]);

  const openDocs = useCallback((docs: ProfileDocument[], index: number) => {
    setPreviewDocs(docs);
    setPreviewIndex(index);
    setPreviewOpen(true);
  }, []);

  const shareProfile = useCallback(async () => {
    if (!view) {
      return;
    }
    const message = [
      'PayTrue Retailer Profile',
      `Name: ${view.header.fullName}`,
      `Retailer ID: ${view.header.retailerCode}`,
      `Email: ${view.header.email || '—'}`,
      `Mobile: ${view.header.mobile || '—'}`,
      `KYC: ${view.header.kycStatus}`,
      `Status: ${view.header.status}`,
    ].join('\n');
    try {
      await Share.share({ message });
    } catch {
      // dismissed
    }
  }, [view]);

  const downloadKyc = useCallback(() => {
    if (!view) {
      return;
    }
    const docs = view.kyc.documents;
    if (!docs.length) {
      showToast('No KYC documents available', 'info');
      return;
    }
    openDocs(docs, 0);
    showToast('Open documents to save or share from preview', 'info');
  }, [openDocs, view]);

  const onSupport = useCallback(
    (action: ProfileSupportAction) => {
      if (action === 'ticket') {
        navigation.navigate('RaiseTicket');
        return;
      }
      if (action === 'help') {
        navigation.navigate('Support');
        return;
      }
      if (action === 'privacy') {
        navigation.navigate('PrivacyPolicy');
        return;
      }
      if (action === 'refund') {
        navigation.navigate('RefundPolicy');
        return;
      }
      navigation.navigate('TermsConditions');
    },
    [navigation],
  );

  if (isLoading || !view) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <StatusBar
          barStyle={theme.statusBar}
          backgroundColor={theme.background}
        />
        <LoadingSkeleton theme={theme} />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <StatusBar
          barStyle={theme.statusBar}
          backgroundColor={theme.surface}
        />
        <ProfileHeader
          topInset={insets.top}
          theme={theme}
          onBack={() => navigation.goBack()}
          onEdit={() => navigation.navigate('EditProfile')}
        />
        <EmptyState
          theme={theme}
          title="Unable to load profile"
          subtitle={error || 'Please check your connection and retry'}
          onRetry={() => void refresh()}
        />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.statusBar} backgroundColor={theme.surface} />
      <ProfileHeader
        topInset={insets.top}
        theme={theme}
        onBack={() => navigation.goBack()}
        onEdit={() => navigation.navigate('EditProfile')}
        onShare={shareProfile}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: Spacing.lg,
          paddingTop: Spacing.lg,
          paddingBottom: insets.bottom + 170,
        }}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => void refresh()}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }>
        <Animated.View entering={FadeInUp.duration(320)}>
          <ProfileHeroCard data={view.header} theme={theme} />
        </Animated.View>
        <Animated.View entering={FadeInUp.delay(40).duration(320)}>
          <StatsGrid data={view.stats} theme={theme} />
        </Animated.View>
        <Animated.View entering={FadeInUp.delay(80).duration(320)}>
          <InfoCard
            title="Personal Information"
            subtitle="Account & Contact Details"
            rows={personalRows}
            theme={theme}
          />
        </Animated.View>
        <Animated.View entering={FadeInUp.delay(120).duration(320)}>
          <BusinessCard
            data={view.business}
            completion={view.header.profileCompletion}
            theme={theme}
          />
        </Animated.View>
        <Animated.View entering={FadeInUp.delay(160).duration(320)}>
          <KycDocumentsCard
            documents={view.kyc.documents}
            theme={theme}
            onOpen={openDocs}
          />
        </Animated.View>
        <Animated.View entering={FadeInUp.delay(200).duration(320)}>
          <BankDetailsCard
            data={view.bank}
            theme={theme}
            onOpenProof={openDocs}
          />
        </Animated.View>
        <Animated.View entering={FadeInUp.delay(240).duration(320)}>
          <SecuritySection
            biometricStatus={view.kyc.biometricStatus}
            lastLogin={view.personal.lastLogin}
            lastLoginIp={view.personal.lastLoginIp}
            theme={theme}
            mpinCreated={mpinStatus?.isMpinCreated === true}
            onChangePassword={() => navigation.navigate('ChangePassword')}
            onManageBiometric={() => navigation.navigate('BiometricKyc')}
            onChangeMpin={() => navigation.navigate('ChangeMpin')}
            onForgotMpin={() => navigation.navigate('ForgotMpin', { source: 'app' })}
            onCreateMpin={() => navigation.navigate('CreateMpin')}
          />
        </Animated.View>
        <Animated.View entering={FadeInUp.delay(280).duration(320)}>
          <SupportCard theme={theme} onAction={onSupport} />
        </Animated.View>
      </ScrollView>

      <BottomActions
        theme={theme}
        bottomInset={insets.bottom}
        onEdit={() => navigation.navigate('EditProfile')}
        onDownloadKyc={downloadKyc}
        onShare={shareProfile}
      />

      <DocumentPreviewModal
        visible={previewOpen}
        documents={previewDocs}
        index={previewIndex}
        onClose={() => setPreviewOpen(false)}
        onIndexChange={setPreviewIndex}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
});

export const ViewProfileScreen = memo(ViewProfileScreenComponent);
