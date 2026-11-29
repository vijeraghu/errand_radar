import { StyleSheet, View } from 'react-native';

import { AppText, Card, Chip, ProductImage } from '@/components';
import { tintFor } from '@/data/status';
import type { Find, Item } from '@/data/types';
import { radii, space } from '@/theme/tokens';

/** One neighbour find: an illustrated "photo" of the item (D5) and what the neighbour said. */
export function FindCard({ find, item }: { find: Find; item: Item }) {
  return (
    // overflow hidden rounds the photo's top corners; on Android it clips children only, so the shadow stays.
    <Card level="raised" radius={radii.card} padding={0} style={styles.card} testID="find-card">
      <View testID="find-photo" style={[styles.photo, { backgroundColor: tintFor(item.kind) }]}>
        <ProductImage kind={item.kind} size={112} testID="find-product" />
        <View testID="find-chip-corner" style={styles.chipCorner}>
          <Chip label={item.name} tone="frost" testID="find-item-chip" />
        </View>
      </View>
      <View testID="find-body" style={styles.body}>
        <AppText variant="heading">{find.shopName}</AppText>
        <AppText variant="small" style={styles.meta}>
          {`${find.minutesOffRoute} min off your route · ${find.postedAgo}`}
        </AppText>
        <AppText variant="body" style={styles.note}>
          {`“${find.note}”`}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  photo: { height: 168, alignItems: 'center', justifyContent: 'center' },
  chipCorner: { position: 'absolute', top: space.md, left: space.md },
  body: { padding: space.lg },
  meta: { marginTop: 2 },
  note: { marginTop: space.sm },
});
