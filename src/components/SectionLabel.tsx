import { StyleSheet } from 'react-native';

import { AppText } from './AppText';

/** Uppercase section label with section spacing. */
export function SectionLabel({ children }: { children: string }) {
  return (
    <AppText variant="label" accessibilityRole="header" style={styles.label}>
      {children}
    </AppText>
  );
}

const styles = StyleSheet.create({
  label: { marginTop: 28, marginBottom: 10 },
});
