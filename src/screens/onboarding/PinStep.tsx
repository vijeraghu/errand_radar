import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, Chip, PillButton, PlaceIcon } from '@/components';
import { places } from '@/data/mock';
import type { PinnedPlace } from '@/data/types';
import { buttonHeight, colors } from '@/theme/tokens';

import { StepIntro } from './StepIntro';

type PlaceId = 'home' | 'office'; // first run pins the walk's two ends; the gym is added later in Places
const PLACE_IDS: PlaceId[] = ['home', 'office'];

/** Step 3: pin the two ends of the walk. Milestone 1 pins the sample addresses (no location yet). */
export function PinStep() {
  const [pinned, setPinned] = useState<Record<PlaceId, boolean>>({ home: false, office: false });
  return (
    <>
      <StepIntro
        icon={<PlaceIcon name="pin" size={96} testID="step-icon" />}
        title="Pin Home and Office."
        body="Nudges only happen on the walk between them."
      />
      <View style={styles.cards}>
        {PLACE_IDS.map((id) => (
          <PlaceCard key={id} id={id} place={places[id]} pinned={pinned[id]} onPin={() => setPinned((p) => ({ ...p, [id]: true }))} />
        ))}
      </View>
    </>
  );
}

function PlaceCard({ id, place, pinned, onPin }: { id: PlaceId; place: PinnedPlace; pinned: boolean; onPin: () => void }) {
  return (
    <Card testID={`pin-${id}`}>
      <View style={styles.row}>
        <PlaceIcon name={id} size={40} testID="place-icon" />
        <View style={styles.text}>
          <AppText variant="heading">{place.label}</AppText>
          {pinned ? <AppText variant="small">{place.address}</AppText> : null}
        </View>
        {/* One 56px slot for both states: the chip is vertically centred and the card never jumps. */}
        <View testID="pin-action" style={styles.action}>
          {pinned ? (
            <Chip label="Pinned" dotColor={colors.onRoute} tone="outline" />
          ) : (
            <PillButton label={`Pin ${place.label}`} variant="secondary" onPress={onPin} />
          )}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  cards: { marginTop: 24, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
  action: { height: buttonHeight, justifyContent: 'center' },
});
