import { StyleSheet, View } from 'react-native';

import { colors, radii, uiType } from '@/theme/tokens';

import { AppText } from './AppText';

export type ChipTone = 'white' | 'frost' | 'outline';

export interface ChipProps {
  label: string;
  dotColor?: string;
  tone?: ChipTone;
  testID?: string;
}

/** 28px pill with an optional 8px status dot. */
export function Chip({ label, dotColor, tone = 'white', testID = 'chip' }: ChipProps) {
  return (
    <View testID={testID} style={[styles.chip, styles[tone]]}>
      {dotColor ? <View testID="chip-dot" style={[styles.dot, { backgroundColor: dotColor }]} /> : null}
      <AppText style={uiType.chip} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 28,
    paddingHorizontal: 12,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
  },
  white: { backgroundColor: colors.card },
  frost: { backgroundColor: colors.frost, borderWidth: 1, borderColor: colors.frostBorder },
  outline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.hairline },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
