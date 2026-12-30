import React, { memo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface ReceiptViewerProps {
  uri: string;
  label?: string;
}

const ReceiptViewerComponent = ({
  uri,
  label = 'Payment Receipt',
}: ReceiptViewerProps) => {
  const [fullscreen, setFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  if (!uri) {
    return null;
  }

  return (
    <>
      <View style={styles.wrap}>
        <View style={styles.header}>
          <Text style={styles.label}>{label}</Text>
          <Pressable onPress={() => setFullscreen(true)} hitSlop={8}>
            <MaterialCommunityIcons
              name="fullscreen"
              size={22}
              color={Colors.primary}
            />
          </Pressable>
        </View>
        <Pressable onPress={() => setFullscreen(true)} style={styles.preview}>
          {loading && !error ? (
            <ActivityIndicator color={Colors.primary} style={styles.loader} />
          ) : null}
          {error ? (
            <View style={styles.errorBox}>
              <MaterialCommunityIcons
                name="image-off-outline"
                size={28}
                color={Colors.tabInactive}
              />
              <Text style={styles.errorText}>Unable to load receipt</Text>
            </View>
          ) : (
            <Image
              source={{ uri }}
              style={styles.image}
              resizeMode="cover"
              onLoadStart={() => {
                setLoading(true);
                setError(false);
              }}
              onLoadEnd={() => setLoading(false)}
              onError={() => {
                setLoading(false);
                setError(true);
              }}
            />
          )}
        </Pressable>
        <Text style={styles.hint}>Tap to zoom · Full screen preview</Text>
      </View>

      <Modal
        visible={fullscreen}
        transparent
        animationType="fade"
        onRequestClose={() => setFullscreen(false)}>
        <View style={styles.modalRoot}>
          <Pressable
            style={styles.closeBtn}
            onPress={() => setFullscreen(false)}
            hitSlop={12}>
            <MaterialCommunityIcons name="close" size={26} color={Colors.white} />
          </Pressable>
          <Image
            source={{ uri }}
            style={styles.fullImage}
            resizeMode="contain"
          />
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginTop: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  preview: {
    height: 200,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.inputBackground,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  loader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  errorBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  hint: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.tabInactive,
  },
  modalRoot: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.94)',
    justifyContent: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 48,
    right: 20,
    zIndex: 2,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullImage: {
    width: '100%',
    height: '80%',
  },
});

export const ReceiptViewer = memo(ReceiptViewerComponent);
