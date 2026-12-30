import React, { memo, useMemo } from 'react';
import { InfoCard } from '@/components/profile/InfoCard';
import type { ProfileInfoRowData } from '@/components/profile/InfoRow';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import type { ProfileBusinessSection } from '@/modules/profile/types/profileView.types';

interface BusinessCardProps {
  data: ProfileBusinessSection;
  completion: number;
  theme: ProfileUiTheme;
}

const BusinessCardComponent = ({
  data,
  completion,
  theme,
}: BusinessCardProps) => {
  const rows = useMemo<ProfileInfoRowData[]>(
    () => [
      { id: 'outlet', icon: 'store', label: 'Outlet Name', value: data.outletName },
      {
        id: 'business',
        icon: 'briefcase-outline',
        label: 'Business Name',
        value: data.businessName,
      },
      {
        id: 'type',
        icon: 'shape-outline',
        label: 'Business Type',
        value: data.businessType,
      },
      {
        id: 'gst',
        icon: 'file-certificate-outline',
        label: 'GST Number',
        value: data.gstNumber,
        copyable: true,
      },
      {
        id: 'address',
        icon: 'map-marker-outline',
        label: 'Business Address',
        value: data.address,
      },
      {
        id: 'status',
        icon: 'check-decagram-outline',
        label: 'Outlet Status',
        value: data.outletStatus,
      },
    ],
    [data],
  );

  return (
    <InfoCard
      title="Outlet & Business"
      subtitle="Business registration details"
      rows={rows}
      theme={theme}
      rightBadge={`${completion}% Complete`}
    />
  );
};

export const BusinessCard = memo(BusinessCardComponent);
