import React, { memo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { upiAtmService } from '@/modules/aeps/services/upiAtm.service';
import { useUpiAtmStore } from '@/modules/aeps/store/upiAtm.store';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { SummaryRow } from '@/modules/dmt/components/SummaryRow';
import { amountToWordsINR } from '@/utils/amountToWords';
import { formatINR } from '@/utils/currency';
import { getErrorMessage } from '@/utils/error';

type Props = NativeStackScreenProps<AepsStackParamList, 'UpiAtmConfirm'>;

const UpiAtmConfirmScreenComponent = ({ navigation }: Props) => {
  const mobile = useUpiAtmStore(state => state.mobile);
  const amount = useUpiAtmStore(state => state.amount);
  const setQrResponse = useUpiAtmStore(state => state.setQrResponse);
  const [loading, setLoading] = useState(false);

  const onGenerate = async () => {
    if (!mobile || !amount) {
      Alert.alert('Missing details', 'Please enter mobile and amount again.');
      return;
    }

    // MPIN is only for DMT IMPS/NEFT — not UPI ATM
    setLoading(true);
    try {
      const response = await upiAtmService.generateQr({
        customerMobile: mobile,
        amount,
      });
      setQrResponse(response);
      navigation.navigate('UpiAtmQr');
    } catch (error) {
      Alert.alert(
        'Unable to generate QR',
        getErrorMessage(error, 'Please try again.'),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <DmtScreen
      title="Confirm Details"
      subtitle="Review before generating QR"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title="Generate QR Code"
          loading={loading}
          onPress={onGenerate}
        />
      }>
      <Animated.View entering={FadeInUp.duration(400)}>
        <DmtCard>
          <View style={styles.badge}>
            <MaterialCommunityIcons
              name="shield-check-outline"
              size={18}
              color={Colors.primary}
            />
            <Text style={styles.badgeText}>Secure UPI ATM request</Text>
          </View>

          <SummaryRow label="Mobile Number" value={mobile} />
          <SummaryRow
            label="Amount"
            value={formatINR(amount)}
            emphasize
          />
          <SummaryRow
            label="Amount in Words"
            value={amountToWordsINR(amount)}
          />
        </DmtCard>

        <View style={styles.note}>
          <MaterialCommunityIcons
            name="clock-outline"
            size={18}
            color={Colors.primary}
          />
          <Text style={styles.noteText}>
            A secure QR will be generated from the server. Complete the cash
            withdrawal at the ATM before the QR expires.
          </Text>
        </View>
      </Animated.View>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    alignSelf: 'flex-start',
    backgroundColor: Colors.softBlue,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    marginBottom: Spacing.md,
  },
  badgeText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  note: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    backgroundColor: Colors.softBlue,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.softBlueMid,
  },
  noteText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 20,
  },
});

export const UpiAtmConfirmScreen = memo(UpiAtmConfirmScreenComponent);
