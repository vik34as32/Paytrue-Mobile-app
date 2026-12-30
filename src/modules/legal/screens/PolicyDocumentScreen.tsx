import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  SectionList,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import {
  ContactCard,
  PolicyAccordion,
  PolicyHeader,
  PolicyLoading,
  PolicySearch,
} from '@/modules/legal/components';
import {
  getPolicyById,
  POLICY_ROUTE_MAP,
  type PolicyRouteName,
} from '@/modules/legal/constants/documents';
import { useLegalTheme } from '@/modules/legal/hooks/useLegalTheme';
import { usePolicySearch } from '@/modules/legal/hooks/usePolicySearch';
import type { ProfileStackParamList } from '@/modules/profile/navigation/types';
import type { PolicySectionData } from '@/modules/legal/types/policy.types';

type PolicyDetailRoute = PolicyRouteName;

type Props = NativeStackScreenProps<ProfileStackParamList, PolicyDetailRoute>;

type ListSection = {
  title: string;
  data: PolicySectionData[];
};

const PolicyDocumentScreenComponent = ({ navigation, route }: Props) => {
  const insets = useSafeAreaInsets();
  const theme = useLegalTheme();
  const policyId = POLICY_ROUTE_MAP[route.name as PolicyRouteName];
  const document = getPolicyById(policyId);

  const [loading, setLoading] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const { query, setQuery, filteredSections, isEmpty, hasQuery } =
    usePolicySearch(document?.sections ?? []);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 380);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!document) {
      return;
    }
    // Expand first section by default for better reading UX
    setExpandedIds(new Set([document.sections[0]?.id].filter(Boolean)));
  }, [document]);

  const onToggle = useCallback((id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const sections: ListSection[] = useMemo(
    () => [{ title: 'Sections', data: filteredSections }],
    [filteredSections],
  );

  if (!document) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <PolicyHeader
          title="Policy"
          topInset={insets.top}
          theme={theme}
          onBack={() => navigation.goBack()}
        />
        <Text style={[styles.empty, { color: theme.body }]}>
          Policy not found.
        </Text>
      </View>
    );
  }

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
      <StatusBar barStyle={theme.statusBar} backgroundColor={theme.surface} />
      <PolicyHeader
        title={document.title}
        subtitle={`Updated ${document.lastUpdated}`}
        accent={document.accent}
        topInset={insets.top}
        theme={theme}
        onBack={() => navigation.goBack()}
      />
      <PolicySearch value={query} onChangeText={setQuery} theme={theme} />

      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
        contentContainerStyle={{
          paddingHorizontal: Spacing.lg,
          paddingBottom: insets.bottom + Spacing['5xl'],
          paddingTop: Spacing.sm,
        }}
        ListHeaderComponent={
          <View style={styles.intro}>
            <Text style={[styles.introTitle, { color: theme.heading }]}>
              {document.shortTitle} overview
            </Text>
            <Text style={[styles.introBody, { color: theme.body }]}>
              {document.subtitle}. Tap a section to expand. Use search to jump
              to keywords quickly.
            </Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <PolicyAccordion
            section={item}
            index={index}
            expanded={expandedIds.has(item.id)}
            accent={document.accent}
            theme={theme}
            onToggle={onToggle}
          />
        )}
        ListEmptyComponent={
          hasQuery && isEmpty ? (
            <View style={styles.emptyWrap}>
              <Text style={[styles.empty, { color: theme.body }]}>
                No sections match “{query.trim()}”.
              </Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          <View style={styles.footer}>
            <Text style={[styles.footerLabel, { color: theme.body }]}>
              Questions about this policy?
            </Text>
            <ContactCard theme={theme} />
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  intro: {
    marginBottom: Spacing['2xl'],
  },
  introTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    marginBottom: Spacing.xs,
  },
  introBody: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  emptyWrap: {
    paddingVertical: Spacing['3xl'],
    alignItems: 'center',
  },
  empty: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    textAlign: 'center',
    padding: Spacing.lg,
  },
  footer: {
    marginTop: Spacing.md,
  },
  footerLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
});

export const PolicyDocumentScreen = memo(PolicyDocumentScreenComponent);
