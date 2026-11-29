import { StyleSheet, View } from 'react-native';

import { AppText, Chip, Screen } from '@/components';
import { finds } from '@/data/mock';
import type { Find, Item } from '@/data/types';
import { useAppState } from '@/state/app-state';
import { space } from '@/theme/tokens';

import { FindCard } from './FindCard';
import { FindsEmpty } from './FindsEmpty';

/** Finds: neighbour photos of things on my list, at shops on my route (S6). */
export default function FindsScreen() {
  const { items } = useAppState();
  // Only finds for things that are on my list right now.
  const onMyList = finds.flatMap((find): { find: Find; item: Item }[] => {
    const item = items.find((i) => i.id === find.itemId);
    return item ? [{ find, item }] : [];
  });

  return (
    <Screen>
      <AppText variant="label">From neighbours</AppText>
      <AppText variant="headline" style={styles.headline}>
        Finds.
      </AppText>
      {/* D1/D5: the photos are illustrated samples until there is a backend. */}
      <View style={styles.sampleChip}>
        <Chip label="Sample photos" tone="frost" testID="sample-chip" />
      </View>
      <AppText variant="muted" style={styles.intro}>
        Photos of things on your list, at shops on your route.
      </AppText>
      {onMyList.length > 0 ? (
        <View testID="finds-list" style={styles.list}>
          {onMyList.map(({ find, item }) => (
            <FindCard key={find.id} find={find} item={item} />
          ))}
        </View>
      ) : (
        <FindsEmpty />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headline: { marginTop: 6 },
  sampleChip: { marginTop: space.md },
  intro: { marginTop: space.md },
  list: { marginTop: space.xxl, gap: space.lg },
});
