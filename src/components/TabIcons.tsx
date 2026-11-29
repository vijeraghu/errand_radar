import type { ReactNode } from 'react';
import type { ColorValue } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

export type TabIconName = 'today' | 'list' | 'finds' | 'places';

const ICONS: Record<TabIconName, (color: ColorValue) => ReactNode> = {
  // a small radar: rings, a sweep and the centre
  today: (color) => (
    <>
      <Circle cx={12} cy={12} r={8.5} />
      <Circle cx={12} cy={12} r={4.25} />
      <Path d="M12 12l5.5-5.5" />
      <Circle cx={12} cy={12} r={1.4} fill={color} />
    </>
  ),
  // a checklist
  list: (color) => (
    <>
      <Path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10" />
      <Circle cx={5} cy={6.5} r={1.3} fill={color} />
      <Circle cx={5} cy={12} r={1.3} fill={color} />
      <Circle cx={5} cy={17.5} r={1.3} fill={color} />
    </>
  ),
  // a camera (neighbour photos)
  finds: () => (
    <>
      <Path d="M4 8.5h3l1.6-2.5h6.8L17 8.5h3V19H4z" />
      <Circle cx={12} cy={13.25} r={3.25} />
    </>
  ),
  // a map pin
  places: () => (
    <>
      <Path d="M12 21s-7-6-7-11.25a7 7 0 0 1 14 0C19 15 12 21 12 21z" />
      <Circle cx={12} cy={9.75} r={2.5} />
    </>
  ),
};

/** Simple line icons for the four tabs (D10). */
export function TabIcon({ name, color, size = 24 }: { name: TabIconName; color: ColorValue; size?: number }) {
  return (
    <Svg testID={`tab-icon-${name}`} width={size} height={size} viewBox="0 0 24 24">
      <G fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        {ICONS[name](color)}
      </G>
    </Svg>
  );
}
