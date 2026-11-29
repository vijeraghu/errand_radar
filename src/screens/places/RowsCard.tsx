import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Card } from '@/components';
import { colors, space } from '@/theme/tokens';

/** Raised white card (radius 24) holding full-width rows; put a <Divider /> between rows. */
export function RowsCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Card padding={0} style={style}>
      {children}
    </Card>
  );
}

/** 1px hairline between two rows, inset to the row padding. */
export function Divider() {
  return <View style={styles.divider} />;
}

/** Shared row layout for every row card on Places. */
export const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.xl,
    paddingVertical: space.lg,
  },
  text: { flex: 1, gap: 2 },
});

const styles = StyleSheet.create({
  divider: { height: 1, backgroundColor: colors.hairline, marginHorizontal: space.xl },
});
