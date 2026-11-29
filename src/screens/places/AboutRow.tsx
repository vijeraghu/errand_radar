import { useRouter } from 'expo-router';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppText, PressableScale } from '@/components';
import { colors, elevation, radii, space } from '@/theme/tokens';

/** White raised row with a chevron that opens About & licences. */
export function AboutRow({ style }: { style?: StyleProp<ViewStyle> }) {
  const router = useRouter();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel="About & licences"
      onPress={() => router.push('/about')}
      style={[styles.row, style]}>
      <AppText variant="heading" style={styles.label}>
        {'About & licences'}
      </AppText>
      <Svg width={20} height={20} viewBox="0 0 24 24">
        <Path d="M9 5l7 7-7 7" stroke={colors.muted} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.card,
    borderRadius: radii.card,
    paddingHorizontal: space.xl,
    paddingVertical: space.lg,
    ...elevation.raised,
  },
  label: { flex: 1 },
});
