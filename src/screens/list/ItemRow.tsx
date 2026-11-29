import { StyleSheet, View } from 'react-native';

import { AppText, Card, Chip, ProductImage, RefillRing } from '@/components';
import { avgDaysBetween, refillProgress, sourceLabel, statusColor, statusFor, statusLabel } from '@/data/status';
import type { Item } from '@/data/types';
import { space } from '@/theme/tokens';

/** "From Blinkit · every 5 days"; just the source while the usual gap is unknown (or under half a day). */
function sourceLine(item: Item): string {
  const avg = avgDaysBetween(item);
  const days = avg === null ? 0 : Math.round(avg);
  if (days < 1) return sourceLabel(item.source);
  return `${sourceLabel(item.source)} · ${days === 1 ? 'every day' : `every ${days} days`}`;
}

/** One thing you buy: refill ring around the 3D product, name, status and where it comes from. */
export function ItemRow({ item, today }: { item: Item; today: string }) {
  const status = statusFor(item, today);

  return (
    <Card padding={space.lg} testID="item-card">
      <View style={styles.row}>
        <RefillRing progress={refillProgress(item, today)} color={statusColor[status]} size={64} stroke={5}>
          <ProductImage kind={item.kind} size={34} testID="item-image" />
        </RefillRing>
        <View style={styles.text}>
          <AppText variant="heading" testID="item-name">
            {item.name}
          </AppText>
          {/* StatusChip is white-only; on this white card the outlined tone keeps the pill visible. */}
          <Chip label={statusLabel[status]} dotColor={statusColor[status]} tone="outline" testID="status-chip" />
          <AppText variant="small">{sourceLine(item)}</AppText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  text: { flex: 1, gap: 6 },
});
