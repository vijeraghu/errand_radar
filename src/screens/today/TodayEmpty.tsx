import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, PillButton, PlaceIcon, PressableScale } from '@/components';
import { useAppState } from '@/state/app-state';
import { radii, space } from '@/theme/tokens';

/** Nothing is due on this walk: a calm card, no coral. */
export function TodayEmpty() {
  const router = useRouter();
  const { replayDemoWalk } = useAppState();

  return (
    <>
      <Card testID="today-empty" level="flat" radius={radii.hero} padding={28} style={styles.card}>
        <PlaceIcon testID="empty-check" name="check" size={72} />
        <AppText variant="title" style={styles.title}>
          Nothing to grab today.
        </AppText>
        <AppText variant="muted" style={styles.body}>
          Nothing you buy is running low on this route. Enjoy the walk.
        </AppText>
      </Card>
      <View style={styles.actions}>
        <PillButton label="See small wins" variant="quiet" onPress={() => router.push('/wins')} />
        {/* D4: milestone 1 only, so the nudge can be tried again without restarting. */}
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Replay demo walk"
          onPress={replayDemoWalk}
          hitSlop={space.sm}
          style={styles.replay}>
          <AppText variant="small" style={styles.replayText}>
            Replay demo walk
          </AppText>
        </PressableScale>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: space.xxl, alignItems: 'center' },
  title: { marginTop: space.lg, textAlign: 'center' },
  body: { marginTop: space.sm, textAlign: 'center' },
  actions: { marginTop: space.xxl },
  replay: { alignSelf: 'center', marginTop: space.sm, paddingVertical: space.md, paddingHorizontal: space.lg },
  replayText: { textDecorationLine: 'underline' },
});
