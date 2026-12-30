import React, { memo, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import {
  UPI_ATM_MAX_AMOUNT,
  UPI_ATM_MIN_AMOUNT,
  useUpiAtmStore,
} from '@/modules/aeps/store/upiAtm.store';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { FormField } from '@/modules/dmt/components/FormField';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { amountToWordsINR } from '@/utils/amountToWords';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<AepsStackParamList, 'UpiAtmAmount'>;

const QUICK_AMOUNTS = [500, 1000, 2000, 5000, 10000];

const UpiAtmAmountScreenComponent = ({ navigation }: Props) => {
  const savedAmount = useUpiAtmStore(state => state.amount);
  const setAmount = useUpiAtmStore(state => state.setAmount);
  const [amountText, setAmountText] = useState(
    savedAmount > 0 ? String(savedAmount) : '',
  );
  const [error, setError] = useState<string | undefined>();

  const amount = Number(amountText) || 0;
  const words = useMemo(
    () => (amount > 0 ? amountToWordsINR(amount) : ''),
    [amount],
  );
  const isValid =
    amount >= UPI_ATM_MIN_AMOUNT && amount <= UPI_ATM_MAX_AMOUNT;

  const onContinue = () => {
    if (!isValid) {
      setError(
        `Amount must be between ${formatINR(UPI_ATM_MIN_AMOUNT)} and ${formatINR(UPI_ATM_MAX_AMOUNT)}`,
      );
      return;
    }
    setError(undefined);
    setAmount(amount);
    navigation.navigate('UpiAtmConfirm');
  };

  return (
    <DmtScreen
      title="Enter Amount"
      subtitle="UPI ATM withdrawal"
      onBack={() => navigation.goBack()}
      footer={<GradientButton title="Continue" onPress={onContinue} />}>
      <Animated.View entering={FadeInUp.duration(400)}>
        <DmtCard>
          <FormField
            label="Withdrawal Amount"
            placeholder="Enter amount"
            keyboardType="number-pad"
            value={amountText}
            onChangeText={text => {
              setAmountText(text.replace(/\D/g, ''));
              if (error) {
                setError(undefined);
              }
            }}
            error={error}
            rightSlot={
              isValid ? (
                <MaterialCommunityIcons
                  name="check-circle"
                  size={22}
                  color={Colors.success}
                />
              ) : (
                <Text style={styles.rupee}>₹</Text>
              )
            }
          />

          {words ? (
            <View style={styles.wordsBox}>
              <Text style={styles.wordsLabel}>Amount in words</Text>
              <Text style={styles.wordsValue}>{words}</Text>
            </View>
          ) : null}

          <View style={styles.quickRow}>
            {QUICK_AMOUNTS.map(value => {
              const active = amount === value;
              return (
                <Pressable
                  key={value}
                  onPress={() => {
                    setAmountText(String(value));
                    setError(undefined);
                  }}
                  style={[styles.chip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    ₹{value.toLocaleString('en-IN')}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.limits}>
            <View style={styles.limitCell}>
              <Text style={styles.limitLabel}>Minimum</Text>
              <Text style={styles.limitValue}>
                {formatINR(UPI_ATM_MIN_AMOUNT)}
              </Text>
            </View>
            <View style={styles.limitDivider} />
            <View style={styles.limitCell}>
              <Text style={styles.limitLabel}>Maximum</Text>
              <Text style={styles.limitValue}>
                {formatINR(UPI_ATM_MAX_AMOUNT)}
              </Text>
            </View>
          </View>
        </DmtCard>
      </Animated.View>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  rupee: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.tabInactive,
  },
  wordsBox: {
    backgroundColor: Colors.secureBg,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  wordsLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.successDark,
    marginBottom: 4,
  },
  wordsValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  chip: {
    backgroundColor: Colors.softBlue,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.softBlueMid,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  chipTextActive: {
    color: Colors.white,
  },
  limits: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  limitCell: {
    flex: 1,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.inputBackground,
  },
  limitDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  limitLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
  limitValue: {
    marginTop: 4,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
});

export const UpiAtmAmountScreen = memo(UpiAtmAmountScreenComponent);
