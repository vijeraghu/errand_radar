import { fireEvent, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { mockRouter, renderWithState } from '../../test/test-utils';
import { FLUENT_EMOJI_MIT, FONTS_NOTICE } from '@/data/licenses';
import AboutScreen from '@/screens/about/AboutScreen';
import { colors, type } from '@/theme/tokens';

test('shows the MIT notice for the 3D images', async () => {
  await renderWithState(<AboutScreen />, { onboarded: true });
  expect(screen.getByText(/@lobehub\/fluent-emoji-3d/)).toBeTruthy();
  expect(screen.getByText(/Copyright \(c\) 2023 LobeHub/)).toBeTruthy();
  expect(screen.getByText(/Permission is hereby granted, free of charge/)).toBeTruthy();
  expect(screen.getByText(/SIL Open Font License/)).toBeTruthy();
});

test('shows the app name, version and both licence sections in the spec copy', async () => {
  await renderWithState(<AboutScreen />, { onboarded: true });
  expect(screen.getByText('Errand Radar')).toHaveStyle(type.headline);
  expect(screen.getByText('Version 1.0.0 · milestone 1 (sample data)')).toHaveStyle(type.small);
  expect(screen.getByRole('header', { name: '3D images' })).toBeTruthy();
  expect(screen.getByRole('header', { name: 'Fonts' })).toBeTruthy();
  expect(
    screen.getByText(
      '3D objects are Fluent Emoji by Microsoft, packaged as @lobehub/fluent-emoji-3d. Used under the MIT licence:',
    ),
  ).toHaveStyle(type.body);
  expect(screen.getByText(FONTS_NOTICE)).toHaveStyle(type.body);
});

test('prints the full MIT text, small, on a flat white card', async () => {
  await renderWithState(<AboutScreen />, { onboarded: true });
  const licence = screen.getByTestId('mit-licence');
  expect(licence.props.children).toBe(FLUENT_EMOJI_MIT);
  expect(licence).toHaveStyle(type.small);
  const card = StyleSheet.flatten(screen.getByTestId('mit-card').props.style);
  expect(card.backgroundColor).toBe(colors.card);
  expect(card.boxShadow).toBeUndefined();
});

test('the back button goes back', async () => {
  await renderWithState(<AboutScreen />, { onboarded: true });
  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
  expect(mockRouter.back).toHaveBeenCalledTimes(1);
});
