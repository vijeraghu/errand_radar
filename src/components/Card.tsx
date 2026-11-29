import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, elevation, radii, type Elevation } from '@/theme/tokens';

export interface CardProps {
  children?: ReactNode;
  level?: Elevation;
  /** Background tint (e.g. tintFor(kind)); white when omitted. */
  tint?: string;
  radius?: number;
  padding?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Card({ children, level = 'raised', tint, radius = radii.card, padding = 20, style, testID }: CardProps) {
  return (
    <View testID={testID} style={[{ backgroundColor: tint ?? colors.card, borderRadius: radius, padding }, elevation[level], style]}>
      {children}
    </View>
  );
}
