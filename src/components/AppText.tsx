import { Text, type TextProps } from 'react-native';

import { type TypeVariant, type } from '@/theme/tokens';

export type AppTextProps = TextProps & { variant?: TypeVariant; color?: string };

/** All text goes through here: picks the family/size from the type tokens (never fontWeight). */
export function AppText({ variant = 'body', color, style, ...rest }: AppTextProps) {
  return <Text {...rest} style={[type[variant], color ? { color } : null, style]} />;
}
