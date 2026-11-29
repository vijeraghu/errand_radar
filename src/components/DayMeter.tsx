import { StyleSheet, View } from 'react-native';

import { meterSegments } from '@/data/status';
import { colors } from '@/theme/tokens';

export interface DayMeterProps {
  /** Days since the last order. */
  days: number;
  /** Usual gap in days (rounded); segments past it turn coral. null when unknown. */
  usual: number | null;
  total?: number;
}

/** Row of `total` segments, one per day since the last order (C6). */
export function DayMeter({ days, usual, total = 6 }: DayMeterProps) {
  const segments = meterSegments(days, total);
  const filled = segments.filter(Boolean).length;
  const colorFor = (on: boolean, i: number) =>
    !on ? colors.track : usual !== null && i >= usual ? colors.runningLow : colors.ink;

  return (
    <View accessible accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: filled }} style={styles.row}>
      {segments.map((on, i) => (
        <View key={i} testID={on ? 'meter-on' : 'meter-off'} style={[styles.segment, { backgroundColor: colorFor(on, i) }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 6, borderRadius: 3 },
});
