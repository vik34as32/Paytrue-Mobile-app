import React, { memo } from 'react';
import { ProfileInfoRow } from '@/modules/profile/components/ProfileCards/ProfileInfoRow';
import { ProfileSectionCard } from '@/modules/profile/components/ProfileCards/ProfileSectionCard';
import type { ProfileAccountSection } from '@/modules/profile/types/profileView.types';

interface AccountInfoCardProps {
  data: ProfileAccountSection;
}

const AccountInfoCardComponent = ({ data }: AccountInfoCardProps) => (
  <ProfileSectionCard
    title="Account Information"
    icon="account-cog-outline"
    accent="#6366F1">
    <ProfileInfoRow
      label="Account Status"
      value={data.accountStatus}
      icon="account-check"
    />
    <ProfileInfoRow label="User Type" value={data.userType} icon="account-badge" />
    <ProfileInfoRow
      label="Parent Distributor"
      value={data.parentDistributor}
      icon="account-supervisor"
    />
    <ProfileInfoRow
      label="Distributor Code"
      value={data.distributorCode}
      icon="barcode"
    />
    <ProfileInfoRow
      label="Parent Mobile"
      value={data.parentMobile}
      icon="cellphone"
    />
    <ProfileInfoRow label="Parent Email" value={data.parentEmail} icon="email-outline" />
    <ProfileInfoRow label="Created Date" value={data.createdAt} icon="calendar-plus" />
    <ProfileInfoRow
      label="Updated Date"
      value={data.updatedAt}
      icon="calendar-edit"
      last
    />
  </ProfileSectionCard>
);

export const AccountInfoCard = memo(AccountInfoCardComponent);
