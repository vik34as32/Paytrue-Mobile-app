import React, { memo, useCallback, useMemo } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { ProfileDocument } from '@/modules/profile/types/profileView.types';

interface KycDocumentsCardProps {
  documents: ProfileDocument[];
  theme: ProfileUiTheme;
  onOpen: (docs: ProfileDocument[], index: number) => void;
}

const PREFERRED = [
  'aadhaar-front',
  'aadhaar-back',
  'pan',
  'pan-card',
  'owner-photo',
];

const KycDocumentsCardComponent = ({
  documents,
  theme,
  onOpen,
}: KycDocumentsCardProps) => {
  const docs = useMemo(() => {
    const preferred = PREFERRED.map(id =>
      documents.find(d => d.id === id || d.label.toLowerCase().includes(id.replace('-', ' '))),
    ).filter((d): d is ProfileDocument => Boolean(d));
    const rest = documents.filter(
      d =>
        !preferred.some(p => p.uri === d.uri) &&
        !d.id.includes('passbook') &&
        !d.id.includes('cheque') &&
        !d.id.includes('video'),
    );
    const merged = [...preferred, ...rest];
    // Dedupe by uri
    const seen = new Set<string>();
    return merged.filter(d => {
      if (seen.has(d.uri)) {
        return false;
      }
      seen.add(d.uri);
      return true;
    });
  }, [documents]);

  const openAt = useCallback(
    (index: number) => () => onOpen(docs, index),
    [docs, onOpen],
  );

  return (
    <View
      style={[
        styles.card,
        Shadow.soft,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}>
      <Text style={[styles.title, { color: theme.heading }]}>KYC Documents</Text>
      <Text style={[styles.subtitle, { color: theme.body }]}>
        Tap a document to preview full screen
      </Text>

      {docs.length === 0 ? (
        <View style={styles.empty}>
          <MaterialCommunityIcons
            name="file-image-outline"
            size={28}
            color={theme.body}
          />
          <Text style={[styles.emptyText, { color: theme.body }]}>
            No KYC documents uploaded
          </Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {docs.map((doc, index) => (
            <Pressable
              key={`${doc.id}-${index}`}
              onPress={openAt(index)}
              style={styles.tile}>
              <Image
                source={{ uri: doc.uri }}
                style={styles.image}
                resizeMode="cover"
              />
              <View style={styles.overlay}>
                <MaterialCommunityIcons
                  name="magnify-plus-outline"
                  size={16}
                  color="#FFF"
                />
              </View>
              <Text
                style={[styles.label, { color: theme.heading }]}
                numberOfLines={2}>
                {doc.label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
  },
  subtitle: {
    marginTop: 2,
    marginBottom: Spacing.md,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  tile: {
    width: '48%',
    flexGrow: 1,
    maxWidth: '48%',
  },
  image: {
    width: '100%',
    aspectRatio: 1.2,
    borderRadius: Radius.lg,
    backgroundColor: '#EEF2FF',
  },
  overlay: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(15,23,42,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    textAlign: 'center',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.xs,
  },
  emptyText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
  },
});

export const KycDocumentsCard = memo(KycDocumentsCardComponent);
