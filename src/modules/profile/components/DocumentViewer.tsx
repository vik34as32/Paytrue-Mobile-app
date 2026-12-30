import React, { memo } from 'react';
import {
  Image,
  Modal,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { ProfileDocument } from '@/modules/profile/types/profileView.types';

interface DocumentViewerProps {
  document: ProfileDocument | null;
  visible: boolean;
  onClose: () => void;
}

const DocumentViewerComponent = ({
  document,
  visible,
  onClose,
}: DocumentViewerProps) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <View style={styles.root}>
        <View style={[styles.topBar, { paddingTop: insets.top + Spacing.sm }]}>
          <Text style={styles.title} numberOfLines={1}>
            {document?.label || 'Document'}
          </Text>
          <Pressable onPress={onClose} hitSlop={12} style={styles.closeBtn}>
            <MaterialCommunityIcons name="close" size={24} color={Colors.white} />
          </Pressable>
        </View>
        {document?.uri ? (
          <Image
            source={{ uri: document.uri }}
            style={styles.image}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Preview unavailable</Text>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  title: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.white,
    marginRight: Spacing.md,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    flex: 1,
    width: '100%',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.7)',
  },
});

export const DocumentViewer = memo(DocumentViewerComponent);
