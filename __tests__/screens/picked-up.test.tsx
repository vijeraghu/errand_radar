import { act, fireEvent, screen } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import { processColor, StyleSheet } from 'react-native';

import { animatedPropsOf, mockRouter, renderWithState } from '../../test/test-utils';
import { sampleItems } from '@/data/mock';
import type { Item } from '@/data/types';
import PickedUpScreen from '@/screens/picked-up/PickedUpScreen';
import { colors, elevation, radii, type } from '@/theme/tokens';

jest.mock('expo-image-picker', () => ({
  ...jest.requireActual('expo-image-picker'),
  launchImageLibraryAsync: jest.fn(),
}));
const launchLibrary = jest.mocked(ImagePicker.launchImageLibraryAsync);

const pickedCoke = { onboarded: true, lastPickedUp: 'diet-coke' };

test('confirms the pickup with refill reset and week wins', async () => {
  await renderWithState(<PickedUpScreen />, pickedCoke);
  for (const t of ['Picked up.', 'Diet Coke is off your mind for a while. No delivery fee.', 'Refill clock reset',
    'Next one in about 5 days', "This week's small wins", '₹60', 'Add a photo for neighbours', 'Add photo', 'Done'])
    expect(screen.getByText(t)).toBeTruthy();
});

test('See all small wins and Done navigate', async () => {
  await renderWithState(<PickedUpScreen />, pickedCoke);
  await fireEvent.press(screen.getByText('See all small wins'));
  expect(mockRouter.push).toHaveBeenCalledWith('/wins');
  await fireEvent.press(screen.getByText('Done'));
  expect(mockRouter.back).toHaveBeenCalled();
});

test('spells out the three week stats and the optional photo prompt', async () => {
  await renderWithState(<PickedUpScreen />, pickedCoke);
  for (const t of ["We'll watch it from today.", '2', 'deliveries skipped', 'fees avoided', '9 min', 'walking',
    'Optional', 'Help people on your route see Village Hyper Market has it.'])
    expect(screen.getByText(t)).toBeOnTheScreen();
});

test('names whatever was picked up, with its own usual gap', async () => {
  await renderWithState(<PickedUpScreen />, { onboarded: true, lastPickedUp: 'eggs' });
  expect(screen.getByText('Eggs is off your mind for a while. No delivery fee.')).toBeOnTheScreen();
  expect(screen.getByText('Next one in about 7 days')).toBeOnTheScreen();
});

test('falls back to the nudged item (Diet Coke) when nothing was picked up', async () => {
  await renderWithState(<PickedUpScreen />, { onboarded: true, lastPickedUp: null });
  expect(screen.getByText('Diet Coke is off your mind for a while. No delivery fee.')).toBeOnTheScreen();
  expect(screen.getByText('Next one in about 5 days')).toBeOnTheScreen();
});

test('an item with no usual gap yet says it will learn one', async () => {
  // A note bought for the first time: one purchase, so there is no average gap to count down.
  const bulbs: Item = { id: 'note-bulbs-1', name: 'Bulbs', kind: 'other', source: 'My notes', purchases: ['2026-11-26'] };
  await renderWithState(<PickedUpScreen />, { onboarded: true, items: [...sampleItems, bulbs], lastPickedUp: bulbs.id });
  expect(screen.getByText('Bulbs is off your mind for a while. No delivery fee.')).toBeOnTheScreen();
  expect(screen.getByText("We'll learn how often you buy it")).toBeOnTheScreen();
  expect(screen.queryByText(/Next one in about/)).not.toBeOnTheScreen();
});

test('week wins come from state: a pickup makes them 3 / ₹90 / 11 min (D3)', async () => {
  const { store } = await renderWithState(<PickedUpScreen />, { onboarded: true });
  await act(async () => store.dispatch({ type: 'pickUp', itemId: 'diet-coke' }));
  for (const t of ['3', '₹90', '11 min']) expect(screen.getByText(t)).toBeOnTheScreen();
  expect(screen.queryByText('₹60')).not.toBeOnTheScreen();
});

test('the refill ring resets from full to empty in green around the product', async () => {
  jest.useFakeTimers();
  try {
    await renderWithState(<PickedUpScreen />, pickedCoke);
    const ring = screen.getByTestId('refill-ring');
    expect(ring).toHaveStyle({ width: 88, height: 88 });
    expect(ring).toHaveAccessibilityValue({ now: 0 });
    const arc = screen.getByTestId('refill-arc');
    expect(arc.props).toMatchObject({ strokeWidth: 7 });
    expect(arc.props.stroke).toEqual({ type: 0, payload: processColor(colors.onRoute) });
    expect(animatedPropsOf(arc).strokeDashoffset).toBeCloseTo(0); // starts full (from = 1)
    await act(async () => void jest.advanceTimersByTime(2000));
    const c = 2 * Math.PI * ((88 - 7) / 2);
    expect(animatedPropsOf(arc).strokeDashoffset).toBeCloseTo(c); // empties to 0
    expect(screen.getByTestId('picked-product')).toHaveStyle({ width: 48, height: 48 });
  } finally {
    jest.useRealTimers();
  }
});

test('layout: check icon, headline, raised white cards, coral only on Done', async () => {
  await renderWithState(<PickedUpScreen />, pickedCoke);
  expect(screen.getByTestId('picked-check')).toHaveStyle({ width: 64, height: 64 });
  expect(screen.getByText('Picked up.')).toHaveStyle(type.headline);
  expect(screen.getByText('Diet Coke is off your mind for a while. No delivery fee.')).toHaveStyle(type.muted);
  expect(screen.getByText('Refill clock reset')).toHaveStyle(type.label);
  expect(screen.getByText('Next one in about 5 days')).toHaveStyle(type.heading);
  expect(screen.getByText("We'll watch it from today.")).toHaveStyle(type.small);
  expect(screen.getByText('Add a photo for neighbours')).toHaveStyle(type.heading);
  for (const id of ['refill-card', 'week-wins-card', 'photo-card'])
    expect(screen.getByTestId(id)).toHaveStyle({ backgroundColor: colors.card, borderRadius: radii.card, ...elevation.raised });

  const fill = (name: string) => StyleSheet.flatten(screen.getByRole('button', { name }).props.style);
  expect(fill('Done')).toMatchObject({ backgroundColor: colors.accent });
  expect(fill('Add photo')).toMatchObject({ backgroundColor: colors.card, ...elevation.raised });
  expect(fill('See all small wins')).toMatchObject({ borderWidth: 1, borderColor: colors.hairline });
  const coral = screen.getAllByRole('button').filter((b) => StyleSheet.flatten(b.props.style).backgroundColor === colors.accent);
  expect(coral.map((b) => b.props.accessibilityLabel)).toEqual(['Done']);
});

test('pads for the bottom inset as a stack screen (C4)', async () => {
  await renderWithState(<PickedUpScreen />, pickedCoke);
  expect(StyleSheet.flatten(screen.getByTestId('picked-up-screen').props.contentContainerStyle)).toMatchObject({ paddingBottom: 48 });
});

describe('optional photo (D4)', () => {
  const picked: ImagePicker.ImagePickerResult = { canceled: false, assets: [{ uri: 'file:///p.jpg', width: 1200, height: 900 }] };
  const savedCopy = 'Saved on this phone. Sharing with neighbours comes in a later version.';

  beforeEach(() => launchLibrary.mockReset());

  test('opens the photo library for an image; cancelling adds no thumbnail', async () => {
    launchLibrary.mockResolvedValue({ canceled: true, assets: null });
    const { store } = await renderWithState(<PickedUpScreen />, pickedCoke);
    await fireEvent.press(screen.getByText('Add photo'));
    expect(launchLibrary).toHaveBeenCalledWith({ mediaTypes: ['images'], quality: 0.7 });
    await act(async () => {});
    expect(screen.queryByTestId('photo-thumbnail')).not.toBeOnTheScreen();
    expect(screen.queryByText(savedCopy)).not.toBeOnTheScreen();
    expect(screen.getByText('Add photo')).toBeOnTheScreen();
    expect(store.getState().photoUri).toBeNull();
  });

  test('a picked photo shows as a 120px rounded thumbnail with the honest copy (D1)', async () => {
    launchLibrary.mockResolvedValue(picked);
    const { store } = await renderWithState(<PickedUpScreen />, pickedCoke);
    await fireEvent.press(screen.getByText('Add photo'));
    const thumb = await screen.findByTestId('photo-thumbnail');
    expect(thumb).toHaveStyle({ width: 120, height: 120, borderRadius: radii.inner });
    expect(JSON.stringify(thumb.props.source)).toContain('file:///p.jpg');
    expect(screen.getByText(savedCopy)).toHaveStyle(type.small);
    expect(screen.queryByText(/shared with neighbours on this route/)).not.toBeOnTheScreen();
    expect(screen.queryByText('Add photo')).not.toBeOnTheScreen();
    expect(store.getState().photoUri).toBe('file:///p.jpg');
  });

  test('Remove photo (a quiet pill) clears it', async () => {
    launchLibrary.mockResolvedValue(picked);
    const { store } = await renderWithState(<PickedUpScreen />, pickedCoke);
    await fireEvent.press(screen.getByText('Add photo'));
    await screen.findByTestId('photo-thumbnail');
    expect(StyleSheet.flatten(screen.getByRole('button', { name: 'Remove photo' }).props.style)).toMatchObject({
      borderWidth: 1, borderColor: colors.hairline,
    });
    await fireEvent.press(screen.getByText('Remove photo'));
    expect(screen.queryByTestId('photo-thumbnail')).not.toBeOnTheScreen();
    expect(screen.queryByText(savedCopy)).not.toBeOnTheScreen();
    expect(screen.getByText('Add photo')).toBeOnTheScreen();
    expect(store.getState().photoUri).toBeNull();
  });
});
