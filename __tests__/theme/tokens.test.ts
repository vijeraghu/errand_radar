import { colors, productTints, neutralTint, radii, buttonHeight, type, uiType, motion, elevation } from '@/theme/tokens';
import { fonts } from '@/theme/fonts';

test('palette matches the spec exactly', () => {
  expect(colors.background).toBe('#F6F3EE');
  expect(colors.card).toBe('#FFFFFF');
  expect(colors.ink).toBe('#1C1F26');
  expect(colors.muted).toBe('#5B6070');
  expect(colors.accent).toBe('#FF7A55');
  expect(colors.onRoute).toBe('#1F8A5B');
  expect(colors.dueSoon).toBe('#E9B957');
  expect(colors.runningLow).toBe('#FF7A55');
  expect(colors.you).toBe('#3D6BD9');
});

test('the off-track colour is strong enough to see on white (C7)', () => {
  expect(colors.trackStrong).toBe('rgba(28, 31, 38, 0.18)');
});

test('product tints match the spec', () => {
  expect(productTints).toEqual({ drink: '#FDECEA', milk: '#E8F1FB', eggs: '#FFF3DE', bread: '#FBEBD9' });
  expect(neutralTint).toBe('#F1ECE4');
});

test('shape, type and motion tokens match the spec', () => {
  expect(radii.hero).toBe(32);
  expect(radii.card).toBe(24);
  expect(buttonHeight).toBe(56);
  expect(type.headline.fontFamily).toBe(fonts.headline);
  expect(type.headline.fontSize).toBe(34);
  expect(type.headline.letterSpacing).toBeLessThan(0);
  expect(type.body.fontFamily).toBe(fonts.regular);
  expect(type.body.fontSize).toBe(15);
  expect(type.label.fontSize).toBe(12);
  expect(type.label.textTransform).toBe('uppercase');
  expect(motion.pressScale).toBe(0.96);
  expect(Object.keys(elevation).sort()).toEqual(['flat', 'floating', 'raised']);
  for (const t of Object.values(type)) expect(t.fontWeight).toBeUndefined();
});

test('fonts are picked by family name', () => {
  expect(fonts).toEqual({
    headline: 'PlusJakartaSans_800ExtraBold',
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semibold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
  });
});

test('chip and tab labels are Inter 600 by family, never fontWeight', () => {
  expect(uiType.chip).toMatchObject({ fontFamily: fonts.semibold, fontSize: 13, color: colors.ink });
  expect(uiType.tab).toMatchObject({ fontFamily: fonts.semibold, fontSize: 12 });
  for (const t of Object.values(uiType)) expect(t.fontWeight).toBeUndefined();
});
