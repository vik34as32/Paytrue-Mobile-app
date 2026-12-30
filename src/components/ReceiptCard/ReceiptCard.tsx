import React, { memo, useMemo } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  PAYTRUE_BLUE,
  PayTrueWordmark,
} from '@/components/ReceiptCard/PayTrueWordmark';
import { Colors } from '@/constants/colors';
import { FontFamily } from '@/constants/typography';
import type { ReceiptData, ReceiptField } from '@/types/receipt';
import {
  formatReceiptAmount,
  formatReceiptDate,
  formatReceiptTime,
  isReceiptSuccess,
} from '@/utils/mapReceiptData';

const DEFAULT_LOGO = require('../../assets/images/paytrue-logo-mark.png');

interface ReceiptCardProps {
  data: ReceiptData;
  /** Logical render width — capture scales to 1080px */
  width?: number;
  style?: StyleProp<ViewStyle>;
}

interface InfoRowProps {
  icon: string;
  label: string;
  value: string;
  emphasize?: boolean;
}

const InfoRow = memo(({ icon, label, value, emphasize }: InfoRowProps) => (
  <View style={styles.infoRow}>
    <View style={styles.infoIcon}>
      <MaterialCommunityIcons name={icon} size={16} color={Colors.primary} />
    </View>
    <View style={styles.infoCopy}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text
        style={[styles.infoValue, emphasize && styles.infoValueStrong]}
        numberOfLines={3}>
        {value || '—'}
      </Text>
    </View>
  </View>
));

const buildRows = (data: ReceiptData): Array<InfoRowProps & { id: string }> => {
  const rows: Array<InfoRowProps & { id: string }> = [];

  if (data.paidTo) {
    rows.push({
      id: 'paidTo',
      icon: 'account',
      label: 'Paid To',
      value: data.paidTo,
      emphasize: true,
    });
  }
  if (data.bankName) {
    rows.push({
      id: 'bank',
      icon: 'bank',
      label: 'Bank',
      value: data.bankName,
    });
  }
  if (data.accountNumber) {
    rows.push({
      id: 'account',
      icon: 'credit-card-outline',
      label: 'Account',
      value: data.accountNumber,
    });
  }
  if (data.ifsc) {
    rows.push({
      id: 'ifsc',
      icon: 'barcode',
      label: 'IFSC',
      value: data.ifsc,
    });
  }
  if (data.referenceId) {
    rows.push({
      id: 'reference',
      icon: 'pound',
      label: 'Reference ID',
      value: data.referenceId,
    });
  }
  if (data.transactionId && data.transactionId !== data.referenceId) {
    rows.push({
      id: 'txn',
      icon: 'file-document-outline',
      label: 'Transaction ID',
      value: data.transactionId,
    });
  }
  if (data.rrn) {
    rows.push({
      id: 'rrn',
      icon: 'pound',
      label: 'RRN',
      value: data.rrn,
    });
  }
  if (data.utr && data.utr !== data.referenceId) {
    rows.push({
      id: 'utr',
      icon: 'swap-horizontal',
      label: 'UTR',
      value: data.utr,
    });
  }

  rows.push({
    id: 'datetime',
    icon: 'calendar-clock',
    label: 'Date & Time',
    value: `${formatReceiptDate(data.date)} · ${formatReceiptTime(
      data.date,
      data.time,
    )}`,
  });

  rows.push({
    id: 'service',
    icon: 'briefcase-outline',
    label: 'Service',
    value: data.service,
  });

  if (data.sender) {
    rows.push({
      id: 'sender',
      icon: 'account-arrow-right',
      label: 'Sender',
      value: data.sender,
    });
  }
  if (data.mobile) {
    rows.push({
      id: 'mobile',
      icon: 'cellphone',
      label: 'Mobile',
      value: data.mobile,
    });
  }
  if (typeof data.charges === 'number') {
    rows.push({
      id: 'charges',
      icon: 'cash',
      label: 'Charges',
      value: formatReceiptAmount(data.charges),
    });
  }
  if (typeof data.gst === 'number') {
    rows.push({
      id: 'gst',
      icon: 'receipt',
      label: 'GST',
      value: formatReceiptAmount(data.gst),
    });
  }
  if (typeof data.walletBalance === 'number') {
    rows.push({
      id: 'wallet',
      icon: 'wallet',
      label: 'Wallet Balance',
      value: formatReceiptAmount(data.walletBalance),
    });
  }

  rows.push({
    id: 'status',
    icon: 'shield-check',
    label: 'Status',
    value: (data.statusLabel || data.status || '—').toUpperCase(),
    emphasize: true,
  });

  (data.extraFields || []).forEach((field: ReceiptField) => {
    rows.push({
      id: field.id,
      icon: field.icon || 'information-outline',
      label: field.label,
      value: field.value,
    });
  });

  return rows;
};

const ReceiptCardComponent = ({
  data,
  width = 360,
  style,
}: ReceiptCardProps) => {
  const success = isReceiptSuccess(String(data.status));
  const rows = useMemo(() => buildRows(data), [data]);
  const scale = width / 360;
  const logo = data.logoSource || DEFAULT_LOGO;

  return (
    <View style={[styles.root, { width }, style]}>
      <View style={[styles.card, { borderRadius: 24 * scale }]}>
        <View style={styles.brandBar}>
          <Image
            source={logo}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="Paytrue logo"
          />
          <PayTrueWordmark size={26} />
        </View>

        <LinearGradient
          colors={['#F75F0C', '#FF8A00']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}>
          <View
            style={[
              styles.statusOrb,
              {
                backgroundColor: success ? '#ECFDF5' : '#FEF2F2',
              },
            ]}>
            <MaterialCommunityIcons
              name={success ? 'check' : 'close'}
              size={36}
              color={success ? Colors.success : Colors.danger}
            />
          </View>
          <Text style={styles.successEyebrow}>
            {success ? 'SUCCESS ✓' : String(data.status).toUpperCase()}
          </Text>
          <Text style={styles.headline}>
            {data.headline ||
              (success ? 'Transaction Successful' : 'Transaction Update')}
          </Text>
          <Text style={styles.amount}>{formatReceiptAmount(data.amount)}</Text>
        </LinearGradient>

        <View style={styles.body}>
          {rows.map((row, index) => (
            <View key={row.id}>
              <InfoRow
                icon={row.icon}
                label={row.label}
                value={row.value}
                emphasize={row.emphasize}
              />
              {index < rows.length - 1 ? <View style={styles.divider} /> : null}
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.powered}>Powered by</Text>
          <View style={styles.footerBrand}>
            <Image source={logo} style={styles.footerLogo} resizeMode="contain" />
            <PayTrueWordmark size={20} />
          </View>
          <Text style={styles.tagline}>Smart Banking. Simplified.</Text>
          <View style={styles.footerLine} />
        </View>

        {/* Soft watermark */}
        <View pointerEvents="none" style={styles.watermark}>
          <MaterialCommunityIcons
            name="qrcode"
            size={120}
            color={`${PAYTRUE_BLUE}14`}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    backgroundColor: '#F3F4F6',
    padding: 16,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: Colors.white,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  brandBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingTop: 18,
    paddingBottom: 14,
    paddingHorizontal: 20,
    backgroundColor: Colors.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E8EEF7',
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  header: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 28,
    paddingHorizontal: 20,
  },
  statusOrb: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  successEyebrow: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: Colors.white,
    letterSpacing: 1.2,
  },
  headline: {
    marginTop: 6,
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
  },
  amount: {
    marginTop: 14,
    fontFamily: FontFamily.bold,
    fontSize: 36,
    color: Colors.white,
  },
  body: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: Colors.white,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    gap: 12,
  },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FFF4ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCopy: {
    flex: 1,
  },
  infoLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.body,
    marginBottom: 2,
  },
  infoValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.heading,
    lineHeight: 20,
  },
  infoValueStrong: {
    fontFamily: FontFamily.bold,
    color: Colors.primaryDark,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E7EB',
    marginLeft: 46,
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 22,
    backgroundColor: Colors.white,
  },
  footerLine: {
    alignSelf: 'stretch',
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E7EB',
    marginVertical: 10,
  },
  powered: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.body,
    letterSpacing: 0.4,
  },
  footerBrand: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  footerLogo: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  tagline: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.body,
  },
  watermark: {
    position: 'absolute',
    right: 12,
    bottom: 72,
    opacity: 1,
  },
});

export const ReceiptCard = memo(ReceiptCardComponent);
export default ReceiptCard;
