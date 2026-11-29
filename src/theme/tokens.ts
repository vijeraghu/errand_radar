import type { TextStyle, ViewStyle } from 'react-native';

import { fonts } from './fonts';

export const colors = {
  background: '#F6F3EE',
  card: '#FFFFFF',
  ink: '#1C1F26',
  muted: '#5B6070',
  accent: '#FF7A55',
  onRoute: '#1F8A5B',
  dueSoon: '#E9B957',
  runningLow: '#FF7A55',
  you: '#3D6BD9',
  hairline: 'rgba(28, 31, 38, 0.08)',
  track: 'rgba(28, 31, 38, 0.08)',
  trackStrong: 'rgba(28, 31, 38, 0.18)',
  youHalo: 'rgba(61, 107, 217, 0.25)',
  frost: 'rgba(255, 255, 255, 0.62)',
  frostBorder: 'rgba(255, 255, 255, 0.9)',
} as const;

export const productTints = { drink: '#FDECEA', milk: '#E8F1FB', eggs: '#FFF3DE', bread: '#FBEBD9' } as const;
/** D2: products the spec gives no tint for. */
export const neutralTint = '#F1ECE4';

export const radii = { hero: 32, card: 24, inner: 20, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 } as const;
export const screenPadding = 20;
export const buttonHeight = 56;

// Warm brown = rgb(94, 64, 37). RN 0.88 renders boxShadow on Android (new architecture).
export type Elevation = 'flat' | 'raised' | 'floating';
export const elevation: Record<Elevation, ViewStyle> = {
  flat: {},
  raised: { boxShadow: '0px 1px 2px rgba(94, 64, 37, 0.06), 0px 6px 16px rgba(94, 64, 37, 0.08)' },
  floating: { boxShadow: '0px 4px 10px rgba(94, 64, 37, 0.08), 0px 18px 40px rgba(94, 64, 37, 0.16)' },
};

export type TypeVariant = 'headline' | 'title' | 'heading' | 'body' | 'muted' | 'label' | 'button' | 'small';
export const type: Record<TypeVariant, TextStyle> = {
  headline: { fontFamily: fonts.headline, fontSize: 34, lineHeight: 38, letterSpacing: -1.2, color: colors.ink },
  title: { fontFamily: fonts.headline, fontSize: 28, lineHeight: 32, letterSpacing: -0.9, color: colors.ink },
  heading: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 22, color: colors.ink },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.ink },
  muted: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.muted },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  button: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 20, color: colors.ink },
  small: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: colors.muted },
};

export const motion = { pressScale: 0.96, spring: { damping: 15, stiffness: 320, mass: 0.6 }, ringMs: 900 } as const;

/** Text for small UI parts: chip labels and tab labels. Same families; never fontWeight. */
export const uiType: Record<'chip' | 'tab', TextStyle> = {
  chip: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, color: colors.ink },
  tab: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, color: colors.muted },
};
