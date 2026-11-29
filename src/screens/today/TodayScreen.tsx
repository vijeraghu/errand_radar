import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, PillButton, RouteStrip, Screen } from '@/components';
import { useAppState, useNudge } from '@/state/app-state';
import { space } from '@/theme/tokens';

import { HeroCard } from './HeroCard';
import { TodayEmpty } from './TodayEmpty';

/** Today: the walk you're on and, at most, one nudge for it. */
export default function TodayScreen() {
  const router = useRouter();
  const { walk, today, pickUp, dismissForWalk, neverSuggestItem } = useAppState();
  const nudge = useNudge();
  const walked = walk.totalMinutes - walk.minutesLeft;

  return (
    <Screen>
      <AppText variant="label">{`${walk.mode} · ${walk.time}`}</AppText>
      <AppText variant="headline" style={styles.headline}>
        {walk.headline}
      </AppText>
      <AppText variant="muted">{`${walk.from} → ${walk.to} · ${walk.minutesLeft} min left`}</AppText>
      {nudge ? (
        <>
          <HeroCard item={nudge.item} shop={nudge.shop} today={today} />
          <View testID="today-route" style={styles.route}>
            <RouteStrip
              from={walk.from}
              to={walk.to}
              youAt={walked / walk.totalMinutes}
              shopAt={(walked + nudge.shop.minutesAhead) / walk.totalMinutes}
              shopName={nudge.shop.name}
            />
          </View>
          <View testID="today-actions" style={styles.actions}>
            <PillButton
              label="I'll pick it up"
              onPress={() => {
                pickUp(nudge.item.id);
                router.push('/picked-up');
              }}
            />
            <View testID="today-secondary-actions" style={styles.row}>
              <PillButton label="Not today" variant="secondary" onPress={dismissForWalk} style={styles.half} />
              <PillButton
                label="Never suggest"
                variant="quiet"
                onPress={() => neverSuggestItem(nudge.item.id)}
                style={styles.half}
              />
            </View>
          </View>
        </>
      ) : (
        <TodayEmpty />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headline: { marginTop: 6 },
  route: { marginTop: space.lg },
  actions: { marginTop: space.xxl },
  row: { marginTop: space.md, flexDirection: 'row', gap: space.md },
  // Two pills share the row; slimmer side padding keeps "Never suggest" on one line on 360dp phones.
  half: { flex: 1, paddingHorizontal: space.lg },
});
