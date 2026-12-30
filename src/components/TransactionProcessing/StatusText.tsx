import React, { memo, useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface StatusTextProps {
  messages: string[];
  hint?: string;
  paused?: boolean;
}

const StatusTextComponent = ({
  messages,
  hint,
  paused = false,
}: StatusTextProps) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (paused || messages.length <= 1) {
      return;
    }
    const id = setInterval(() => {
      setIndex(prev => (prev + 1) % messages.length);
    }, 2000);
    return () => clearInterval(id);
  }, [messages, paused]);

  const message = messages[index] || messages[0] || '';

  return (
    <>
      <Animated.Text
        key={`${message}-${index}`}
        entering={FadeIn.duration(280)}
        exiting={FadeOut.duration(180)}
        style={styles.status}>
        {message}
      </Animated.Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </>
  );
};

const styles = StyleSheet.create({
  status: {
    marginTop: Spacing.xl,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.82)',
    textAlign: 'center',
  },
  hint: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
  },
});

export const StatusText = memo(StatusTextComponent);
