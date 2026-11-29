import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, elevation, radii } from '@/theme/tokens';

import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

/** Round white back button (router.back() unless onBack is given) and an optional title. */
export function TopBar({ title, onBack }: { title?: string; onBack?: () => void }) {
  const router = useRouter();
  return (
    <View style={styles.bar}>
      <PressableScale accessibilityRole="button" accessibilityLabel="Back" hitSlop={8} onPress={onBack ?? (() => router.back())} style={styles.back}>
        <Svg width={20} height={20} viewBox="0 0 24 24">
          <Path d="M15 5l-7 7 7 7" stroke={colors.ink} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </PressableScale>
      {title ? (
        <AppText variant="heading" numberOfLines={1} style={styles.title}>
          {title}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  back: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...elevation.raised,
  },
  title: { flex: 1 },
});
