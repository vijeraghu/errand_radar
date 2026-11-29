import Slider from '@react-native-community/slider';
import { StyleSheet, View } from 'react-native';

import { AppText, Toggle } from '@/components';
import { useAppState } from '@/state/app-state';
import { colors, space } from '@/theme/tokens';

import { Divider, RowsCard, rowStyles } from './RowsCard';

/** Max extra walking, one nudge per walk and quiet hours: read from and written to app state (D2). */
export function NudgeSettingsCard() {
  const { settings, setSettings } = useAppState();
  const { maxDetourMinutes, oneNudgePerWalk, quietHours } = settings;

  const onDetourChange = (value: number) => {
    const minutes = Math.round(value);
    if (minutes !== maxDetourMinutes) setSettings({ maxDetourMinutes: minutes });
  };

  return (
    <RowsCard>
      <View style={styles.detour}>
        <View style={styles.detourHead}>
          <AppText variant="heading" style={rowStyles.text}>
            Max extra walking
          </AppText>
          <AppText variant="heading">{`${maxDetourMinutes} min`}</AppText>
        </View>
        <Slider
          testID="max-detour-slider"
          accessibilityLabel="Max extra walking"
          style={styles.slider}
          minimumValue={1}
          maximumValue={10}
          step={1}
          value={maxDetourMinutes}
          onValueChange={onDetourChange}
          minimumTrackTintColor={colors.ink}
          maximumTrackTintColor={colors.trackStrong}
          thumbTintColor={colors.ink}
        />
        <AppText variant="small">We only suggest a shop if the detour is under this.</AppText>
      </View>
      <Divider />
      <View style={rowStyles.row}>
        <AppText variant="heading" style={rowStyles.text}>
          One nudge per walk
        </AppText>
        <Toggle
          value={oneNudgePerWalk}
          onValueChange={(on) => setSettings({ oneNudgePerWalk: on })}
          accessibilityLabel="One nudge per walk"
        />
      </View>
      <Divider />
      <View style={rowStyles.row}>
        <View style={rowStyles.text}>
          <AppText variant="heading">Quiet hours</AppText>
          <AppText variant="small">{`${quietHours.from} – ${quietHours.to}`}</AppText>
        </View>
        <Toggle
          value={quietHours.enabled}
          onValueChange={(on) => setSettings({ quietHours: { enabled: on } })}
          accessibilityLabel="Quiet hours"
        />
      </View>
    </RowsCard>
  );
}

const styles = StyleSheet.create({
  detour: { paddingHorizontal: space.xl, paddingVertical: space.lg },
  detourHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  slider: { height: 40, marginVertical: space.xs },
});
