import React, { memo, useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import {
  ContactCard,
  PolicyCard,
  PolicyHeader,
  PolicyLoading,
} from '@/modules/legal/components';
import { POLICY_DOCUMENTS } from '@/modules/legal/constants/documents';
import { useLegalTheme } from '@/modules/legal/hooks/useLegalTheme';
import type { ProfileStackParamList } from '@/modules/profile/navigation/types';

type Props = NativeStackScreenProps<ProfileStackParamList, 'LegalPolicies'>;

const LegalPoliciesScreenComponent = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const theme = useLegalTheme();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(timer);
  }, []);

  const openPolicy = useCallback(
    (id: (typeof POLICY_DOCUMENTS)[number]['id']) => {
      if (id === 'privacy') {
        navigation.navigate('PrivacyPolicy');
        return;
      }
      if (id === 'refund') {
        navigation.navigate('RefundPolicy');
        return;
      }
      navigation.navigate('TermsConditions');
    },
    [navigation],
  );

  if (loading) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <StatusBar
          barStyle={theme.statusBar}
          backgroundColor={theme.background}
        />
        <PolicyLoading theme={theme} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <StatusBar
        barStyle={theme.statusBar}
        backgroundColor={theme.surface}
      />
      <PolicyHeader
        title="Legal & Policies"
        subtitle="Privacy, refunds and terms"
        topInset={insets.top}
        theme={theme}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: Spacing.lg,
          paddingTop: Spacing['2xl'],
          paddingBottom: insets.bottom + Spacing['5xl'],
        }}>
        <Animated.View entering={FadeInUp.duration(320)}>
          <Text style={[styles.lead, { color: theme.body }]}>
            Review PayTrue policies for a clear understanding of your rights,
            data practices and transaction rules.
          </Text>
        </Animated.View>

        {POLICY_DOCUMENTS.map((doc, index) => (
          <Animated.View
            key={doc.id}
            entering={FadeInUp.delay(60 + index * 50).duration(320)}>
            <PolicyCard
              title={doc.title}
              subtitle={doc.subtitle}
              icon={doc.icon}
              accent={doc.accent}
              theme={theme}
              onPress={() => openPolicy(doc.id)}
            />
          </Animated.View>
        ))}

        <Text style={[styles.sectionLabel, { color: theme.body }]}>
          Contact
        </Text>
        <Animated.View entering={FadeInUp.delay(220).duration(320)}>
          <ContactCard theme={theme} />
        </Animated.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  lead: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    lineHeight: 22,
    marginBottom: Spacing['2xl'],
  },
  sectionLabel: {
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
});

export const LegalPoliciesScreen = memo(LegalPoliciesScreenComponent);
