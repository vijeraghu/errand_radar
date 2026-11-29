import { StyleSheet, View } from 'react-native';

import { AppText, Card, Chip, DayMeter, ProductImage } from '@/components';
import { avgDaysBetween, daysSinceLast, tintFor } from '@/data/status';
import type { Item, Shop } from '@/data/types';
import { colors, radii, space } from '@/theme/tokens';

import { ShopRow } from './ShopRow';

const dayCount = (n: number) => (n === 1 ? '1 day' : `${n} days`);

/** "You usually buy it every 5 days. Last order 6 days ago." */
function habitLine(usual: number | null, since: number) {
  const every = usual === null ? null : usual === 1 ? 'You usually buy it every day.' : `You usually buy it every ${usual} days.`;
  const last = `Last order ${dayCount(since)} ago.`;
  return every ? `${every} ${last}` : last;
}

/** The one nudge: product on its tint, how often you buy it, and the shop ahead. */
export function HeroCard({ item, shop, today }: { item: Item; shop: Shop; today: string }) {
  const avg = avgDaysBetween(item);
  const usual = avg === null ? null : Math.round(avg); // D5
  const since = daysSinceLast(item, today) ?? 0;

  return (
    <Card testID="hero-card" level="raised" radius={radii.hero} tint={tintFor(item.kind)} padding={24} style={styles.card}>
      <Chip label="On your route" dotColor={colors.onRoute} />
      <View style={styles.product}>
        <ProductImage testID="hero-product" kind={item.kind} size={148} />
      </View>
      <AppText variant="title">{item.name}</AppText>
      <AppText variant="muted" style={styles.habit}>
        {habitLine(usual, since)}
      </AppText>
      <View style={styles.meterHead}>
        <AppText variant="label">Days since last order</AppText>
        <AppText variant="small" color={colors.ink}>
          {dayCount(since)}
        </AppText>
      </View>
      <DayMeter days={since} usual={usual} />
      <ShopRow shop={shop} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: space.xxl },
  product: { alignItems: 'center', marginTop: space.xs, marginBottom: space.md },
  habit: { marginTop: space.xs },
  meterHead: {
    marginTop: space.xl,
    marginBottom: space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
