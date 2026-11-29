import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { colors, elevation, motion, radii } from '@/theme/tokens';

import { PressableScale } from './PressableScale';

export interface ToggleProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
}

const TRACK_W = 52;
const TRACK_H = 32;
const KNOB = 26;
const INSET = 3;
const TRAVEL = TRACK_W - KNOB - INSET * 2;

/** 52×32 switch: green when on, a visible grey when off; the knob springs across. */
export function Toggle({ value, onValueChange, accessibilityLabel }: ToggleProps) {
  const x = useSharedValue(value ? TRAVEL : 0);

  useEffect(() => {
    x.set(withSpring(value ? TRAVEL : 0, motion.spring));
  }, [value, x]);

  const knobStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return (
    <PressableScale
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value }}
      hitSlop={8}
      onPress={() => onValueChange(!value)}
      style={[styles.track, { backgroundColor: value ? colors.onRoute : colors.trackStrong }]}>
      <Animated.View testID="toggle-knob" style={[styles.knob, knobStyle]} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  track: { width: TRACK_W, height: TRACK_H, borderRadius: radii.pill, padding: INSET, justifyContent: 'center' },
  knob: { width: KNOB, height: KNOB, borderRadius: KNOB / 2, backgroundColor: colors.card, ...elevation.raised },
});
