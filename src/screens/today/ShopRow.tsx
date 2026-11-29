import { StyleSheet, View } from 'react-native';

import { AppText, PlaceIcon } from '@/components';
import type { Shop } from '@/data/types';
import { colors, radii, space } from '@/theme/tokens';

const CIRCLE = 48;

/** Frosted shop row inside the hero card (D1: translucent white, not a live blur). */
export function ShopRow({ shop }: { shop: Shop }) {
  return (
    <View testID="shop-row" style={styles.row}>
      <View testID="shop-circle" style={styles.circle}>
        <PlaceIcon testID="shop-icon" name="shop" size={32} />
      </View>
      <View style={styles.text}>
        <AppText variant="heading" numberOfLines={1}>
          {shop.name}
        </AppText>
        <AppText variant="small">{`${shop.minutesAhead} min ahead · +${shop.detourMinutes} min walking`}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginTop: space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radii.inner,
    backgroundColor: colors.frost,
    borderWidth: 1,
    borderColor: colors.frostBorder,
  },
  circle: {
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: CIRCLE / 2,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
});
