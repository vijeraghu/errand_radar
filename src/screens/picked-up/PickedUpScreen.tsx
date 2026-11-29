import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, PillButton, PlaceIcon, ProductImage, RefillRing, Screen, StatTile } from '@/components';
import { sampleItems } from '@/data/mock';
import { avgDaysBetween, formatRupees } from '@/data/status';
import type { Item } from '@/data/types';
import { useAppState } from '@/state/app-state';
import { colors, space } from '@/theme/tokens';

import { PhotoCard } from './PhotoCard';

/** What was just picked up: lastPickedUp, else the nudged item, else the sample Diet Coke. */
function pickedItem(items: Item[], lastPickedUp: string | null, nudgeItemId: string): Item {
  const byId = (id: string | null) => items.find((i) => i.id === id);
  return byId(lastPickedUp) ?? byId(nudgeItemId) ?? sampleItems[0];
}

const days = (n: number) => (n === 1 ? '1 day' : `${n} days`);

/** Confirmation after "I'll pick it up": refill clock reset, this week's wins, optional photo. */
export default function PickedUpScreen() {
  const router = useRouter();
  const { items, lastPickedUp, nudge, weekWins } = useAppState();
  const item = pickedItem(items, lastPickedUp, nudge.itemId);
  const avg = avgDaysBetween(item);

  return (
    <Screen testID="picked-up-screen" edgeBottom>
      <PlaceIcon testID="picked-check" name="check" size={64} />
      <AppText variant="headline" style={styles.headline}>
        Picked up.
      </AppText>
      <AppText variant="muted" style={styles.lede}>
        {`${item.name} is off your mind for a while. No delivery fee.`}
      </AppText>

      <Card testID="refill-card" style={styles.firstCard}>
        <AppText variant="label">Refill clock reset</AppText>
        <View style={styles.refillRow}>
          <RefillRing progress={0} from={1} color={colors.onRoute} size={88} stroke={7}>
            <ProductImage testID="picked-product" kind={item.kind} size={48} />
          </RefillRing>
          <View style={styles.refillText}>
            <AppText variant="heading">
              {avg === null ? "We'll learn how often you buy it" : `Next one in about ${days(Math.round(avg))}`}
            </AppText>
            <AppText variant="small">We&apos;ll watch it from today.</AppText>
          </View>
        </View>
      </Card>

      <Card testID="week-wins-card" style={styles.card}>
        <AppText variant="label">This week&apos;s small wins</AppText>
        <View style={styles.stats}>
          <StatTile value={String(weekWins.deliveriesSkipped)} caption="deliveries skipped" style={styles.stat} />
          <StatTile value={formatRupees(weekWins.feesAvoided)} caption="fees avoided" style={styles.stat} />
          <StatTile value={`${weekWins.walkingMinutes} min`} caption="walking" style={styles.stat} />
        </View>
        <PillButton variant="quiet" label="See all small wins" onPress={() => router.push('/wins')} style={styles.seeAll} />
      </Card>

      <PhotoCard shopName={nudge.shop.name} style={styles.card} />

      <PillButton label="Done" onPress={() => router.back()} style={styles.done} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headline: { marginTop: space.lg },
  lede: { marginTop: space.sm },
  firstCard: { marginTop: space.xxl },
  card: { marginTop: space.lg },
  refillRow: { flexDirection: 'row', alignItems: 'center', gap: space.lg, marginTop: space.lg },
  refillText: { flex: 1, gap: space.xs },
  stats: { flexDirection: 'row', gap: space.md, marginTop: space.lg },
  stat: { flex: 1 },
  seeAll: { marginTop: space.xl },
  done: { marginTop: space.xxl },
});
