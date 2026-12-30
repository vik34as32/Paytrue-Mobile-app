import React, { memo, useCallback, useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { ProfileDocument } from '@/modules/profile/types/profileView.types';

interface DocumentPreviewModalProps {
  visible: boolean;
  documents: ProfileDocument[];
  index: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const DocumentPreviewModalComponent = ({
  visible,
  documents,
  index,
  onClose,
  onIndexChange,
}: DocumentPreviewModalProps) => {
  const insets = useSafeAreaInsets();
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const [loading, setLoading] = React.useState(true);

  const doc = documents[index];

  useEffect(() => {
    scale.value = 1;
    savedScale.value = 1;
    translateX.value = 0;
    translateY.value = 0;
    setLoading(true);
  }, [index, savedScale, scale, translateX, translateY, visible]);

  const pinch = useMemo(
    () =>
      Gesture.Pinch()
        .onUpdate(e => {
          scale.value = Math.min(4, Math.max(1, savedScale.value * e.scale));
        })
        .onEnd(() => {
          savedScale.value = scale.value;
          if (scale.value < 1.05) {
            scale.value = withTiming(1);
            savedScale.value = 1;
            translateX.value = withTiming(0);
            translateY.value = withTiming(0);
          }
        }),
    [savedScale, scale, translateX, translateY],
  );

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .onUpdate(e => {
          if (scale.value > 1) {
            translateX.value = e.translationX;
            translateY.value = e.translationY;
          }
        })
        .onEnd(e => {
          if (scale.value <= 1.05) {
            if (e.translationX < -60 && index < documents.length - 1) {
              onIndexChange(index + 1);
            } else if (e.translationX > 60 && index > 0) {
              onIndexChange(index - 1);
            }
            translateX.value = withTiming(0);
            translateY.value = withTiming(0);
          }
        }),
    [documents.length, index, onIndexChange, scale, translateX, translateY],
  );

  const doubleTap = useMemo(
    () =>
      Gesture.Tap()
        .numberOfTaps(2)
        .onEnd(() => {
          if (scale.value > 1.2) {
            scale.value = withTiming(1);
            savedScale.value = 1;
            translateX.value = withTiming(0);
            translateY.value = withTiming(0);
          } else {
            scale.value = withTiming(2.2);
            savedScale.value = 2.2;
          }
        }),
    [savedScale, scale, translateX, translateY],
  );

  const composed = useMemo(
    () => Gesture.Simultaneous(pinch, pan, doubleTap),
    [doubleTap, pan, pinch],
  );

  const imageStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const goPrev = useCallback(() => {
    if (index > 0) {
      onIndexChange(index - 1);
    }
  }, [index, onIndexChange]);

  const goNext = useCallback(() => {
    if (index < documents.length - 1) {
      onIndexChange(index + 1);
    }
  }, [documents.length, index, onIndexChange]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent>
      <View style={styles.root}>
        <View style={[styles.top, { paddingTop: insets.top + Spacing.sm }]}>
          <Text style={styles.title} numberOfLines={1}>
            {doc?.label || 'Document'}
          </Text>
          <Text style={styles.counter}>
            {documents.length ? `${index + 1}/${documents.length}` : '0/0'}
          </Text>
          <Pressable onPress={onClose} hitSlop={12} style={styles.close}>
            <MaterialCommunityIcons name="close" size={22} color="#FFF" />
          </Pressable>
        </View>

        <GestureDetector gesture={composed}>
          <Animated.View style={styles.stage}>
            {loading ? (
              <ActivityIndicator color="#FFF" style={styles.loader} />
            ) : null}
            {doc?.uri ? (
              <Animated.View style={imageStyle}>
                <Image
                  source={{ uri: doc.uri }}
                  style={styles.image}
                  resizeMode="contain"
                  onLoadStart={() => setLoading(true)}
                  onLoadEnd={() => setLoading(false)}
                />
              </Animated.View>
            ) : null}
          </Animated.View>
        </GestureDetector>

        <View style={[styles.nav, { paddingBottom: insets.bottom + Spacing.md }]}>
          <Pressable
            onPress={goPrev}
            disabled={index <= 0}
            style={[styles.navBtn, index <= 0 && styles.navDisabled]}>
            <MaterialCommunityIcons name="chevron-left" size={28} color="#FFF" />
          </Pressable>
          <Text style={styles.hint}>Pinch · Double tap · Swipe</Text>
          <Pressable
            onPress={goNext}
            disabled={index >= documents.length - 1}
            style={[
              styles.navBtn,
              index >= documents.length - 1 && styles.navDisabled,
            ]}>
            <MaterialCommunityIcons name="chevron-right" size={28} color="#FFF" />
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  title: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: '#FFF',
  },
  counter: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.7)',
  },
  close: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loader: {
    position: 'absolute',
    zIndex: 2,
  },
  image: {
    width: SCREEN_W,
    height: SCREEN_H * 0.62,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
  },
  navBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navDisabled: { opacity: 0.35 },
  hint: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.65)',
  },
});

export const DocumentPreviewModal = memo(DocumentPreviewModalComponent);
