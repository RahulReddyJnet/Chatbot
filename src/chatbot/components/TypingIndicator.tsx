import React, { memo, useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { RV } from '../theme';
import type { ChatBotColors } from '../theme';

const DOT_SIZE = RV(7);

const Dot = memo(({ delay, color }: { delay: number; color: string }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, { toValue: 1, duration: 280, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 280, useNativeDriver: true }),
        Animated.delay(Math.max(0, 560 - delay * 2)),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [anim, delay]);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -(DOT_SIZE + RV(2))] });

  return (
    <Animated.View
      style={[styles.dot, { backgroundColor: color }, { transform: [{ translateY }] }]}
    />
  );
});

Dot.displayName = 'Dot';

type Props = { colors: ChatBotColors };

const TypingIndicator = memo(({ colors }: Props) => (
  <View style={styles.container}>
    <Dot delay={0} color={colors.textSecondary} />
    <Dot delay={140} color={colors.textSecondary} />
    <Dot delay={280} color={colors.textSecondary} />
  </View>
));

TypingIndicator.displayName = 'TypingIndicator';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: RV(5),
    paddingVertical: RV(3),
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
  },
});

export default TypingIndicator;
