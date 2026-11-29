import { StyleSheet } from 'react-native';

import { AppText, Card, PlaceIcon } from '@/components';
import { radii, space } from '@/theme/tokens';

/** Calm, flat card for when no neighbour has spotted anything on my list. */
export function FindsEmpty() {
  return (
    <Card level="flat" radius={radii.card} padding={28} style={styles.card} testID="finds-empty">
      <PlaceIcon name="pin" size={56} testID="finds-empty-pin" />
      <AppText variant="title" style={styles.title}>
        No finds yet.
      </AppText>
      <AppText variant="muted" style={styles.body}>
        When a neighbour spots something on your list, it shows up here.
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: space.xxl, alignItems: 'center' },
  title: { marginTop: space.md, textAlign: 'center' },
  body: { marginTop: space.sm, textAlign: 'center' },
});
