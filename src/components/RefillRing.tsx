import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { colors, motion } from '@/theme/tokens';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface RefillRingProps {
  /** 0..1 share of the usual refill gap that has passed. */
  progress: number;
  color: string;
  size?: number;
  stroke?: number;
  children?: ReactNode;
  /** Where the arc starts animating from on mount (e.g. 1 → 0 for "clock reset"). */
  from?: number;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Ring around a product: track + arc that animates to `progress`, starting at 12 o'clock. */
export function RefillRing({ progress, color, size = 64, stroke = 5, children, from = 0 }: RefillRingProps) {
  const target = clamp01(progress);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  const shown = useSharedValue(clamp01(from));

  useEffect(() => {
    shown.set(withTiming(target, { duration: motion.ringMs }));
  }, [shown, target]);

  const arcProps = useAnimatedProps(() => ({ strokeDashoffset: circumference * (1 - shown.get()) }));

  return (
    <View
      testID="refill-ring"
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(target * 100) }}
      style={[styles.ring, { width: size, height: size }]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={center} cy={center} r={radius} stroke={colors.track} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          testID="refill-arc"
          cx={center}
          cy={center}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          fill="none"
          transform={`rotate(-90 ${center} ${center})`}
          animatedProps={arcProps}
        />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { alignItems: 'center', justifyContent: 'center' },
});
