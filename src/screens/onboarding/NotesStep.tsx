import { StyleSheet, View } from 'react-native';

import { AddField, Chip, ProductImage } from '@/components';
import { useAppState } from '@/state/app-state';

import { StepIntro } from './StepIntro';

/** Step 2: things bought in shops, not online. Notes on the list show as chips. */
export function NotesStep() {
  const { items, addNote } = useAppState();
  const notes = items.filter((i) => i.source === 'My notes');
  return (
    <>
      <StepIntro
        icon={<ProductImage kind="other" size={96} testID="step-icon" />}
        title="Anything else to buy?"
        body="Add things you pick up in shops, not online."
      />
      <View style={styles.field}>
        <AddField onAdd={addNote} />
      </View>
      {notes.length > 0 ? (
        <View style={styles.chips}>
          {notes.map((note) => (
            <Chip key={note.id} label={note.name} testID="note-chip" />
          ))}
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  field: { marginTop: 24 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
});
