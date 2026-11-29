import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, screenPadding } from '@/theme/tokens';

export interface ScreenProps {
  children?: ReactNode;
  scroll?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  testID?: string;
  /** Stack screens (picked-up, wins, about, onboarding): also pad for the bottom inset (C4). */
  edgeBottom?: boolean;
}

/** Ivory page with safe-area top padding; scrolls by default and keeps taps while the keyboard is up. */
export function Screen({ children, scroll = true, contentContainerStyle, testID, edgeBottom = false }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const padding: ViewStyle = {
    paddingTop: insets.top + 12,
    paddingHorizontal: screenPadding,
    paddingBottom: 32 + (edgeBottom ? insets.bottom : 0),
  };

  if (!scroll) {
    return (
      <View testID={testID} style={[styles.page, padding, contentContainerStyle]}>
        {children}
      </View>
    );
  }
  return (
    <ScrollView
      testID={testID}
      style={styles.page}
      contentContainerStyle={[styles.content, padding, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1 },
});
