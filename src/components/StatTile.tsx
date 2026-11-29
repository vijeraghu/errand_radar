import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from './AppText';

export interface StatTileProps {
  value: string;
  caption: string;
  /** e.g. { flex: 1 } to share a row equally. */
  style?: StyleProp<ViewStyle>;
}

/** A big number over a small caption (Picked it up, Small wins). */
export function StatTile({ value, caption, style }: StatTileProps) {
  return (
    <View style={[styles.tile, style]}>
      <AppText variant="title">{value}</AppText>
      <AppText variant="small">{caption}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { gap: 2 },
});
