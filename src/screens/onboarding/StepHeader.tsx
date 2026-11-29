import { StyleSheet, View } from 'react-native';

import { AppText, PressableScale } from '@/components';
import { colors, radii } from '@/theme/tokens';

/** "Step n of 3" on the left, a quiet Skip on the right, then the three step dots. */
export function StepHeader({ step, total, onSkip }: { step: number; total: number; onSkip?: () => void }) {
  return (
    <View>
      <View style={styles.row}>
        <AppText variant="label">{`Step ${step + 1} of ${total}`}</AppText>
        <PressableScale accessibilityRole="button" accessibilityLabel="Skip" hitSlop={8} onPress={onSkip} style={styles.skip}>
          <AppText variant="small">Skip</AppText>
        </PressableScale>
      </View>
      <View style={styles.dots}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} testID="step-dot" style={[styles.dot, { backgroundColor: i === step ? colors.ink : colors.track }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  skip: { height: 44, paddingLeft: 16, justifyContent: 'center' },
  dots: { flexDirection: 'row', gap: 6, marginTop: 4 },
  dot: { width: 24, height: 6, borderRadius: radii.pill },
});
