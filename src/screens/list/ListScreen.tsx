import { StyleSheet, View } from 'react-native';

import { AddField, AppText, Screen } from '@/components';
import { sortByUrgency } from '@/data/status';
import { useAppState } from '@/state/app-state';
import { space } from '@/theme/tokens';

import { ItemRow } from './ItemRow';

/** My list: everything Errand Radar watches, most urgent first, plus a field to add a note. */
export default function ListScreen() {
  const { items, today, addNote } = useAppState();

  return (
    <Screen>
      <AppText variant="label">{items.length === 1 ? '1 thing you buy' : `${items.length} things you buy`}</AppText>
      <AppText variant="headline" accessibilityRole="header" style={styles.headline}>
        My list.
      </AppText>
      <AppText variant="muted" style={styles.intro}>
        We keep an eye on these so you don&apos;t have to.
      </AppText>
      <View style={styles.add}>
        <AddField onAdd={addNote} />
      </View>
      <View testID="item-list" style={styles.list}>
        {sortByUrgency(items, today).map((item) => (
          <ItemRow key={item.id} item={item} today={today} />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headline: { marginTop: 6 },
  intro: { marginTop: 6 },
  add: { marginTop: space.xl },
  list: { marginTop: space.xxl, gap: space.md },
});
