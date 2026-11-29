import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { buttonHeight, colors, elevation, radii } from '@/theme/tokens';

import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export type PillVariant = 'primary' | 'secondary' | 'quiet';

export interface PillButtonProps {
  label: string;
  onPress: () => void;
  variant?: PillVariant;
  testID?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** 56px full pill. Primary is the one coral button on a screen (ink text, haptic tap). */
export function PillButton({ label, onPress, variant = 'primary', testID, disabled, style }: PillButtonProps) {
  return (
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      haptic={variant === 'primary'}
      onPress={onPress}
      style={[styles.base, styles[variant], disabled && styles.disabled, style]}>
      <AppText variant="button" numberOfLines={1}>
        {label}
      </AppText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    height: buttonHeight,
    borderRadius: radii.pill,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.accent, ...elevation.raised },
  secondary: { backgroundColor: colors.card, ...elevation.raised },
  quiet: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.hairline },
  disabled: { opacity: 0.5 },
});
