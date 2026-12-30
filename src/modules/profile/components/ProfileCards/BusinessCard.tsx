import React, { memo } from 'react';
import { ProfileInfoRow } from '@/modules/profile/components/ProfileCards/ProfileInfoRow';
import { ProfileSectionCard } from '@/modules/profile/components/ProfileCards/ProfileSectionCard';
import type { ProfileBusinessSection } from '@/modules/profile/types/profileView.types';

interface BusinessCardProps {
  data: ProfileBusinessSection;
}

const BusinessCardComponent = ({ data }: BusinessCardProps) => (
  <ProfileSectionCard
    title="Business Information"
    icon="storefront-outline"
    accent="#F59E0B">
    <ProfileInfoRow label="Outlet Name" value={data.outletName} icon="store" />
    <ProfileInfoRow
      label="Business Type"
      value={data.businessType}
      icon="briefcase-outline"
    />
    <ProfileInfoRow label="GST Number" value={data.gstNumber} icon="file-certificate-outline" />
    <ProfileInfoRow label="Address" value={data.address} icon="map-marker-outline" />
    <ProfileInfoRow label="State" value={data.state} icon="map" />
    <ProfileInfoRow label="District" value={data.district} icon="map-outline" />
    <ProfileInfoRow label="City" value={data.city} icon="city" />
    <ProfileInfoRow label="Village" value={data.village} icon="home-group" />
    <ProfileInfoRow label="Pincode" value={data.pincode} icon="mailbox" />
    <ProfileInfoRow label="Latitude" value={data.latitude} icon="latitude" />
    <ProfileInfoRow label="Longitude" value={data.longitude} icon="longitude" />
    <ProfileInfoRow
      label="InstantPay Outlet ID"
      value={data.instantPayOutletId}
      icon="tag-outline"
      last
    />
  </ProfileSectionCard>
);

export const BusinessCard = memo(BusinessCardComponent);
