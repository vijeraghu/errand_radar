import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { StyleSheet, View } from 'react-native';

import { colors, radii, uiType } from '@/theme/tokens';

import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

/**
 * Custom bottom tab bar for expo-router/js-tabs (C3): white bar, hairline top border,
 * a 56×32 ivory pill behind the active icon. Presses go through emitter + navigateToTab.
 */
export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View testID="tab-bar" accessibilityRole="tablist" style={[styles.bar, { paddingBottom: insets.bottom + 8 }]}>
      {state.routes.map((route, index) => {
        const focused = index === state.index;
        const { options } = descriptors[route.key];
        const label = options.title ?? route.name;
        const color = focused ? colors.ink : colors.muted;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };
        const onLongPress = () => {
          emitter.emit({ type: 'tabLongPress', target: route.key });
        };

        return (
          <PressableScale
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
            accessibilityState={{ selected: focused }}
            testID={options.tabBarButtonTestID}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.item}>
            <View testID={focused ? 'tab-indicator' : undefined} style={[styles.indicator, focused && styles.indicatorOn]}>
              {options.tabBarIcon?.({ focused, color, size: 24 })}
            </View>
            <AppText style={[uiType.tab, { color }]} numberOfLines={1}>
              {label}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
    paddingTop: 8,
  },
  item: { flex: 1, alignItems: 'center', gap: 4 },
  indicator: { width: 56, height: 32, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center' },
  indicatorOn: { backgroundColor: colors.background },
});
