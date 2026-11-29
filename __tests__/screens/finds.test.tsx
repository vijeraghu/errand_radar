import { screen } from '@testing-library/react-native';

import { renderWithState } from '../../test/test-utils';
import { sampleItems } from '@/data/mock';
import FindsScreen from '@/screens/finds/FindsScreen';
import { placeImages, productImages } from '@/theme/images';
import { colors, elevation, neutralTint, productTints, radii, type } from '@/theme/tokens';

describe('header', () => {
  test('label, headline, a frost "Sample photos" chip under it (D1/D5) and the muted line', async () => {
    await renderWithState(<FindsScreen />, { onboarded: true });
    expect(screen.getByText('From neighbours')).toHaveStyle(type.label);
    expect(screen.getByText('Finds.')).toHaveStyle(type.headline);
    expect(screen.getByText('Sample photos')).toBeOnTheScreen();
    expect(screen.getByTestId('sample-chip')).toHaveStyle({ backgroundColor: colors.frost, borderColor: colors.frostBorder });
    expect(screen.queryByTestId('chip-dot')).not.toBeOnTheScreen();
    expect(screen.getByText('Photos of things on your list, at shops on your route.')).toHaveStyle(type.muted);
  });
});

describe('finds', () => {
  test('shows neighbour finds for items on my list', async () => {
    await renderWithState(<FindsScreen />, { onboarded: true });
    expect(screen.getByText('Finds.')).toBeTruthy();
    expect(screen.getAllByText('Village Hyper Market')).toHaveLength(2);
    expect(screen.getByText('Daily Needs')).toBeTruthy();
    expect(screen.getByText('1 min off your route · 2h ago')).toBeTruthy();
  });

  test('leaves out finds for items that are not on my list', async () => {
    await renderWithState(<FindsScreen />, { onboarded: true, items: sampleItems.filter((i) => i.id !== 'eggs') });
    expect(screen.getAllByText('Village Hyper Market')).toHaveLength(2);
    expect(screen.queryByText('Daily Needs')).not.toBeOnTheScreen();
    expect(screen.queryByText('Eggs')).not.toBeOnTheScreen();
    expect(screen.queryByText('No finds yet.')).not.toBeOnTheScreen();
  });

  test('each find names the shop, how far off route and when, and quotes the neighbour', async () => {
    await renderWithState(<FindsScreen />, { onboarded: true });
    for (const shop of screen.getAllByText(/^(Village Hyper Market|Daily Needs)$/)) expect(shop).toHaveStyle(type.heading);
    for (const meta of ['1 min off your route · 2h ago', '2 min off your route · Yesterday', '1 min off your route · 2 days ago'])
      expect(screen.getByText(meta)).toHaveStyle(type.small);
    for (const note of ['“Cold cans in the second fridge.”', '“Brown eggs are back.”', '“Popcorn and Lay\'s by the billing counter.”'])
      expect(screen.getByText(note)).toHaveStyle(type.body);
  });

  test('each photo carries a frost chip with the item name from my list', async () => {
    await renderWithState(<FindsScreen />, { onboarded: true });
    const chips = screen.getAllByTestId('find-item-chip');
    expect(chips).toHaveLength(3);
    for (const chip of chips) expect(chip).toHaveStyle({ backgroundColor: colors.frost, borderColor: colors.frostBorder });
    for (const name of ['Diet Coke', 'Eggs', 'Snacks']) expect(screen.getByText(name)).toBeOnTheScreen();
  });

  test('each find is a raised white card, radius 24, no padding, clipped to its corners', async () => {
    await renderWithState(<FindsScreen />, { onboarded: true });
    const cards = screen.getAllByTestId('find-card');
    expect(cards).toHaveLength(3);
    for (const card of cards)
      expect(card).toHaveStyle({
        backgroundColor: colors.card, borderRadius: radii.card, padding: 0, overflow: 'hidden', ...elevation.raised,
      });
    for (const body of screen.getAllByTestId('find-body')) expect(body).toHaveStyle({ padding: 16 });
  });

  test('the photo is a 168px tile tinted by the product, with the 3D product centred at 112px (D5)', async () => {
    await renderWithState(<FindsScreen />, { onboarded: true });
    const tints = [productTints.drink, productTints.eggs, neutralTint]; // Diet Coke, Eggs, Snacks (D2)
    screen.getAllByTestId('find-photo').forEach((tile, i) =>
      expect(tile).toHaveStyle({ height: 168, backgroundColor: tints[i], alignItems: 'center', justifyContent: 'center' }),
    );
    const products = screen.getAllByTestId('find-product');
    expect(products.map((p) => p.props.source)).toEqual([
      [productImages.drink], [productImages.eggs], [productImages.snack], // expo-image hands its host a list of sources
    ]);
    for (const p of products) expect(p).toHaveStyle({ width: 112, height: 112 });
  });

  test('the item chip sits in the top-left corner of the photo', async () => {
    await renderWithState(<FindsScreen />, { onboarded: true });
    const corners = screen.getAllByTestId('find-chip-corner');
    expect(corners).toHaveLength(3);
    for (const corner of corners) expect(corner).toHaveStyle({ position: 'absolute', top: 12, left: 12 });
  });

  test('cards stack 24px below the intro with 16px between them', async () => {
    await renderWithState(<FindsScreen />, { onboarded: true });
    expect(screen.getByTestId('finds-list')).toHaveStyle({ marginTop: 24, gap: 16 });
  });
});

describe('no finds', () => {
  test('hides finds for items not on my list', async () => {
    await renderWithState(<FindsScreen />, { onboarded: true, items: sampleItems.filter(i => i.id === 'milk') });
    expect(screen.getByText('No finds yet.')).toBeTruthy();
  });

  test('a calm flat card with a 56px pin, a title and a muted line; the header stays', async () => {
    await renderWithState(<FindsScreen />, { onboarded: true, items: [] });
    const empty = screen.getByTestId('finds-empty');
    expect(empty).toHaveStyle({ backgroundColor: colors.card, borderRadius: radii.card, alignItems: 'center', marginTop: 24 });
    expect(empty).not.toHaveStyle(elevation.raised);
    expect(screen.getByTestId('finds-empty-pin')).toHaveStyle({ width: 56, height: 56 });
    // expo-image hands its host a list of sources
    expect(screen.getByTestId('finds-empty-pin')).toHaveProp('source', [placeImages.pin]);
    expect(screen.getByText('No finds yet.')).toHaveStyle({ ...type.title, textAlign: 'center' });
    expect(screen.getByText('When a neighbour spots something on your list, it shows up here.')).toHaveStyle({
      ...type.muted,
      textAlign: 'center',
    });
    expect(screen.queryAllByTestId('find-card')).toHaveLength(0);
    expect(screen.getByText('Finds.')).toBeOnTheScreen();
    expect(screen.getByText('Sample photos')).toBeOnTheScreen();
  });
});
