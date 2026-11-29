import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { mockRouter, renderWithState } from '../../test/test-utils';
import { monthWins } from '@/data/mock';
import WinsScreen from '@/screens/wins/WinsScreen';
import { colors, elevation, radii, type } from '@/theme/tokens';

test('shows month totals and top items, no streaks', async () => {
  await renderWithState(<WinsScreen />, { onboarded: true });
  for (const t of ['Small wins.', '7', 'deliveries skipped', '₹210', 'fees avoided', '46 min', 'Most picked up', 'Diet Coke', '4×'])
    expect(screen.getByText(t)).toBeTruthy();
  expect(screen.queryByText(/day streak/i)).toBeNull();
});

test('reads the month, the intro, every top item in order and the no-pressure footer', async () => {
  await renderWithState(<WinsScreen />, { onboarded: true });
  for (const t of ['November', 'What walking past the shop saved you this month.', 'walking', '3×', '2×',
    'No streaks, no pressure. Just errands you were doing anyway.'])
    expect(screen.getByText(t)).toBeOnTheScreen();
  expect(screen.getAllByTestId('top-item-name').map((n) => n.props.children)).toEqual(['Diet Coke', 'Snacks', 'Toned milk']);
  expect(screen.queryByText(/points|badge|level up/i)).not.toBeOnTheScreen();
});

test('month wins come from state: a pickup adds one more (D3)', async () => {
  const { store } = await renderWithState(<WinsScreen />, { onboarded: true });
  await act(async () => store.dispatch({ type: 'pickUp', itemId: 'diet-coke' }));
  for (const t of ['8', '₹240', '48 min', '5×']) expect(screen.getByText(t)).toBeOnTheScreen();
  expect(screen.queryByText('₹210')).not.toBeOnTheScreen();
});

test('a month with nothing picked up yet says so instead of an empty list', async () => {
  await renderWithState(<WinsScreen />, { onboarded: true, monthWins: { ...monthWins, topItems: [] } });
  expect(screen.getByText('Nothing picked up yet this month.')).toBeOnTheScreen();
  expect(screen.queryAllByTestId('top-item-name')).toHaveLength(0);
});

test('the back button goes back', async () => {
  await renderWithState(<WinsScreen />, { onboarded: true });
  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
  expect(mockRouter.back).toHaveBeenCalledTimes(1);
});

test('layout: label, headline, a two-column grid of raised stat cards, 40px products, small footer', async () => {
  await renderWithState(<WinsScreen />, { onboarded: true });
  expect(screen.getByText('November')).toHaveStyle(type.label);
  expect(screen.getByText('Small wins.')).toHaveStyle(type.headline);
  expect(screen.getByText('What walking past the shop saved you this month.')).toHaveStyle(type.muted);

  const rows = screen.getAllByTestId('stat-row');
  expect(rows.map((r) => within(r).queryAllByTestId('stat-card').length)).toEqual([2, 1]);
  for (const card of screen.getAllByTestId('stat-card')) {
    expect(card).toHaveStyle({ backgroundColor: colors.card, borderRadius: radii.card, flex: 1, ...elevation.raised });
  }
  expect(screen.getByText('₹210')).toHaveStyle(type.title);

  expect(screen.getByRole('header', { name: 'Most picked up' })).toBeOnTheScreen();
  const images = screen.getAllByTestId('top-item-image');
  expect(images).toHaveLength(3);
  for (const img of images) expect(img).toHaveStyle({ width: 40, height: 40 });
  expect(screen.getByText('No streaks, no pressure. Just errands you were doing anyway.')).toHaveStyle(type.small);
});

test('pads for the bottom inset as a stack screen (C4)', async () => {
  await renderWithState(<WinsScreen />, { onboarded: true });
  expect(StyleSheet.flatten(screen.getByTestId('wins-screen').props.contentContainerStyle)).toMatchObject({ paddingBottom: 48 });
});
