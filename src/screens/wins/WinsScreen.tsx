import { StyleSheet, View } from 'react-native';

import { AppText, Card, ProductImage, Screen, SectionLabel, StatTile, TopBar } from '@/components';
import { formatRupees } from '@/data/status';
import type { Item, MonthWins } from '@/data/types';
import { useAppState } from '@/state/app-state';
import { colors, space } from '@/theme/tokens';

/** Top items joined with the items they refer to (an id no longer on the list is skipped). */
function topItemsOf(monthWins: MonthWins, items: Item[]) {
  return monthWins.topItems.flatMap(({ itemId, count }) => {
    const item = items.find((i) => i.id === itemId);
    return item ? [{ item, count }] : [];
  });
}

function StatCard({ value, caption }: { value: string; caption: string }) {
  return (
    <Card testID="stat-card" style={styles.cell}>
      <StatTile value={value} caption={caption} />
    </Card>
  );
}

/** This month's small wins. Calm totals only: no streaks, points or badges. */
export default function WinsScreen() {
  const { monthWins, items } = useAppState();
  const top = topItemsOf(monthWins, items);

  return (
    <Screen testID="wins-screen" edgeBottom>
      <TopBar />
      <AppText variant="label">{monthWins.month}</AppText>
      <AppText variant="headline" style={styles.headline}>
        Small wins.
      </AppText>
      <AppText variant="muted" style={styles.lede}>
        What walking past the shop saved you this month.
      </AppText>

      <View style={styles.grid}>
        <View testID="stat-row" style={styles.row}>
          <StatCard value={String(monthWins.deliveriesSkipped)} caption="deliveries skipped" />
          <StatCard value={formatRupees(monthWins.feesAvoided)} caption="fees avoided" />
        </View>
        <View testID="stat-row" style={styles.row}>
          <StatCard value={`${monthWins.walkingMinutes} min`} caption="walking" />
          <View style={styles.cell} />
        </View>
      </View>

      <SectionLabel>Most picked up</SectionLabel>
      <Card padding={0} style={styles.list}>
        {top.length === 0 ? (
          <AppText variant="small" style={styles.none}>
            Nothing picked up yet this month.
          </AppText>
        ) : (
          top.map(({ item, count }, index) => (
            <View key={item.id} style={[styles.topRow, index > 0 && styles.divider]}>
              <ProductImage testID="top-item-image" kind={item.kind} size={40} />
              <AppText testID="top-item-name" variant="heading" numberOfLines={1} style={styles.name}>
                {item.name}
              </AppText>
              <AppText variant="heading">{`${count}×`}</AppText>
            </View>
          ))
        )}
      </Card>

      <AppText variant="small" style={styles.footer}>
        No streaks, no pressure. Just errands you were doing anyway.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headline: { marginTop: space.sm },
  lede: { marginTop: space.sm },
  grid: { marginTop: space.xxl, gap: space.md },
  row: { flexDirection: 'row', gap: space.md },
  cell: { flex: 1 },
  list: { paddingHorizontal: space.xl },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md },
  divider: { borderTopWidth: 1, borderTopColor: colors.hairline },
  name: { flex: 1 },
  none: { paddingVertical: space.lg },
  footer: { marginTop: space.xxl, textAlign: 'center' },
});
