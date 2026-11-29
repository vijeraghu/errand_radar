import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { buttonHeight, colors, elevation, radii, type } from '@/theme/tokens';

import { PressableScale } from './PressableScale';

export interface AddFieldProps {
  /** Called with the trimmed, non-empty text; the field then clears. */
  onAdd: (name: string) => void;
  placeholder?: string;
}

/** White raised pill input with a round ink "+" button (My list, First run). */
export function AddField({ onAdd, placeholder = 'Add something to buy…' }: AddFieldProps) {
  const [text, setText] = useState('');

  const submit = () => {
    const name = text.trim();
    if (!name) return;
    onAdd(name);
    setText('');
  };

  return (
    <View style={styles.field}>
      <TextInput
        value={text}
        onChangeText={setText}
        onSubmitEditing={submit}
        submitBehavior="submit"
        returnKeyType="done"
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        accessibilityLabel={placeholder}
        style={styles.input}
      />
      <PressableScale accessibilityRole="button" accessibilityLabel="Add to list" hitSlop={6} onPress={submit} style={styles.add}>
        <Svg width={20} height={20} viewBox="0 0 24 24">
          <Path d="M12 5v14M5 12h14" stroke={colors.card} strokeWidth={2.4} strokeLinecap="round" />
        </Svg>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    height: buttonHeight,
    borderRadius: radii.pill,
    backgroundColor: colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 6,
    gap: 8,
    ...elevation.raised,
  },
  input: { flex: 1, height: buttonHeight, fontFamily: type.body.fontFamily, fontSize: type.body.fontSize, color: colors.ink },
  add: { width: 44, height: 44, borderRadius: radii.pill, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
});
