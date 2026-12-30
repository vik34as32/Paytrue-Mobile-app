import React, { memo, useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { useAepsBanks } from '@/modules/aeps/hooks/useAepsQueries';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { SkeletonLoader } from '@/modules/dmt/components/SkeletonLoader';

type Props = NativeStackScreenProps<AepsStackParamList, 'SelectBank'>;

const SelectBankScreenComponent = ({ navigation }: Props) => {
  const setBanks = useAepsStore(state => state.setBanks);
  const setSelectedBank = useAepsStore(state => state.setSelectedBank);
  const activeService = useAepsStore(state => state.activeService);
  const [query, setQuery] = useState('');

  const { data, isLoading, isError, error, refetch, isFetching } = useAepsBanks();

  useEffect(() => {
    if (data?.length) {
      setBanks(data);
    }
  }, [data, setBanks]);

  const banks = data ?? [];
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return banks;
    }
    return banks.filter(
      bank =>
        bank.name.toLowerCase().includes(q) ||
        bank.shortName.toLowerCase().includes(q) ||
        (bank.iin || bank.id).toLowerCase().includes(q),
    );
  }, [banks, query]);

  return (
    <DmtScreen title="Select Bank" onBack={() => navigation.goBack()} scrollable={false}>
      <View style={styles.searchBox}>
        <MaterialCommunityIcons name="magnify" size={18} color={Colors.body} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search bank / IIN"
          placeholderTextColor={Colors.tabInactive}
          style={styles.searchInput}
        />
      </View>

      {isLoading ? <SkeletonLoader /> : null}

      {isError ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>
            {error instanceof Error ? error.message : 'Unable to load banks'}
          </Text>
          <GradientButton title="Retry" onPress={() => refetch()} />
        </View>
      ) : null}

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={undefined}>
        {isFetching && !isLoading ? (
          <Text style={styles.refreshHint}>Updating bank list…</Text>
        ) : null}
        {filtered.map(bank => (
          <Pressable
            key={bank.id}
            style={styles.card}
            onPress={() => {
              setSelectedBank(bank.id, bank.iin || bank.id);
              const routes = navigation.getState().routes;
              const prev = routes[routes.length - 2];
              if (
                prev?.name === 'BalanceEnquiry' ||
                activeService === 'balance_enquiry'
              ) {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                  return;
                }
                navigation.navigate('BalanceEnquiry');
                return;
              }
              if (prev?.name === 'EnterAadhaar') {
                navigation.goBack();
                return;
              }
              navigation.navigate('EnterAadhaar');
            }}>
            <BankLogoBadge
              bankName={`${bank.name} ${bank.shortName}`}
              size={44}
            />
            <View style={styles.copy}>
              <Text style={styles.name}>{bank.name}</Text>
              <Text style={styles.iin}>IIN · {bank.iin || bank.id}</Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color={Colors.tabInactive}
            />
          </Pressable>
        ))}
      </ScrollView>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 48,
    marginBottom: Spacing.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.heading,
    paddingVertical: 0,
  },
  errorBox: { gap: Spacing.md, marginBottom: Spacing.md },
  errorText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.danger,
  },
  refreshHint: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
    marginBottom: Spacing.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  copy: { flex: 1 },
  name: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  iin: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
});

export const SelectBankScreen = memo(SelectBankScreenComponent);
