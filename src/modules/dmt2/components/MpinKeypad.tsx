import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface MpinKeypadProps {
  value: string;
  onChange: (value: string) => void;
  onBiometric?: () => void;
  maxLength?: number;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'del'];

const MpinKeypadComponent = ({
  value,
  onChange,
  onBiometric,
  maxLength = 4,
}: MpinKeypadProps) => {
  const handlePress = (key: string) => {
    if (key === 'del') {
      onChange(value.slice(0, -1));
      return;
    }
    if (key === 'bio') {
      onBiometric?.();
      return;
    }
    if (value.length < maxLength) {
      onChange(`${value}${key}`);
    }
  };

  return (
    <View>
      <View style={styles.dots}>
        {Array.from({ length: maxLength }).map((_, index) => (
          <View
            key={`dot-${index}`}
            style={[styles.dot, index < value.length && styles.dotFilled]}
          />
        ))}
      </View>

      <View style={styles.grid}>
        {KEYS.map(key => (
          <Pressable
            key={key}
            onPress={() => handlePress(key)}
            style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}>
            {key === 'del' ? (
              <Icon name="backspace-outline" size={22} color={Colors.heading} />
            ) : key === 'bio' ? (
              <MaterialCommunityIcons
                name="fingerprint"
                size={26}
                color={Colors.dmtPrimary}
              />
            ) : (
              <Text style={styles.keyText}>{key}</Text>
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
    marginBottom: Spacing['2xl'],
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  dotFilled: {
    backgroundColor: Colors.dmtPrimary,
    borderColor: Colors.dmtPrimary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  key: {
    width: '30%',
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  keyPressed: {
    backgroundColor: Colors.softBlue,
  },
  keyText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize['2xl'],
    color: Colors.heading,
  },
});

export const MpinKeypad = memo(MpinKeypadComponent);
