import { StyleSheet, View } from 'react-native';

import { AppText, Card, PlaceIcon, Toggle } from '@/components';
import type { SourceId } from '@/data/types';
import { useAppState } from '@/state/app-state';
import { colors } from '@/theme/tokens';

import { StepIntro } from './StepIntro';

const ORDER_APPS: { id: SourceId; name: string }[] = [
  { id: 'blinkit', name: 'Blinkit' },
  { id: 'instamart', name: 'Instamart' },
  { id: 'zepto', name: 'Zepto' },
];

/** Step 1: which order-history apps Errand Radar reads (D1: the toggles are state.sources). */
export function ConnectStep() {
  const { sources, setSource } = useAppState();
  return (
    <>
      <StepIntro
        icon={<PlaceIcon name="bags" size={96} testID="step-icon" />}
        title="Connect your order history."
        body="Pick the apps you order from. Errand Radar learns what you buy from your past orders. It never orders anything."
      />
      {/* Padding lives on an inner view: Card's `padding` shorthand would beat paddingHorizontal on web. */}
      <Card testID="sources-card" padding={0} style={styles.card}>
        <View testID="sources-rows" style={styles.rows}>
          {ORDER_APPS.map(({ id, name }, i) => (
            <View key={id} style={[styles.row, i > 0 && styles.divider]}>
              <AppText variant="heading">{name}</AppText>
              <Toggle value={sources[id]} onValueChange={(on) => setSource(id, on)} accessibilityLabel={name} />
            </View>
          ))}
        </View>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 24 },
  rows: { paddingHorizontal: 20, paddingVertical: 4 },
  row: { minHeight: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  divider: { borderTopWidth: 1, borderTopColor: colors.hairline },
});
