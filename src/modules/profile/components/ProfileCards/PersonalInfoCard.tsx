import React, { memo } from 'react';
import { ProfileInfoRow } from '@/modules/profile/components/ProfileCards/ProfileInfoRow';
import { ProfileSectionCard } from '@/modules/profile/components/ProfileCards/ProfileSectionCard';
import type { ProfilePersonalInfo } from '@/modules/profile/types/profileView.types';

interface PersonalInfoCardProps {
  data: ProfilePersonalInfo;
}

const PersonalInfoCardComponent = ({ data }: PersonalInfoCardProps) => (
  <ProfileSectionCard title="Personal Information" icon="account-circle-outline">
    <ProfileInfoRow label="First Name" value={data.firstName} icon="account" />
    <ProfileInfoRow label="Last Name" value={data.lastName} icon="account-outline" />
    <ProfileInfoRow label="Full Name" value={data.fullName} icon="badge-account" />
    <ProfileInfoRow label="Email" value={data.email} icon="email-outline" />
    <ProfileInfoRow label="Mobile Number" value={data.mobile} icon="cellphone" />
    <ProfileInfoRow
      label="Alternate Mobile"
      value={data.alternateMobile}
      icon="phone-outline"
    />
    <ProfileInfoRow label="User Code" value={data.userCode} icon="tag-outline" />
    <ProfileInfoRow label="Retailer ID" value={data.retailerId} icon="card-account-details-outline" />
    <ProfileInfoRow label="Created Date" value={data.createdAt} icon="calendar" />
    <ProfileInfoRow label="Last Login" value={data.lastLogin} icon="login" />
    <ProfileInfoRow label="Last Login IP" value={data.lastLoginIp} icon="ip-network" />
    <ProfileInfoRow
      label="Email Verification"
      value={data.emailVerified}
      icon="email-check-outline"
    />
    <ProfileInfoRow
      label="Mobile Verification"
      value={data.mobileVerified}
      icon="cellphone-check"
      last
    />
  </ProfileSectionCard>
);

export const PersonalInfoCard = memo(PersonalInfoCardComponent);
