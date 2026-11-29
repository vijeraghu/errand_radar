import { fireEvent, screen, within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { mockRouter, renderWithState } from '../../test/test-utils';
import TodayScreen from '@/screens/today/TodayScreen';
import { placeImages, productImages } from '@/theme/images';
import { buttonHeight, colors, elevation, neutralTint, productTints, radii, type, uiType } from '@/theme/tokens';

beforeEach(() => jest.clearAllMocks());

const bgOf = (el: ReturnType<typeof screen.getByTestId>) => StyleSheet.flatten(el.props.style).backgroundColor;
const coralButtons = () =>
  screen.getAllByRole('button').filter((b) => bgOf(b) === colors.accent).map((b) => b.props.accessibilityLabel);

const meterColors = () =>
  screen.getAllByTestId(/^meter-o(n|ff)$/).map((s) => StyleSheet.flatten(s.props.style).backgroundColor);

// expo-image hands its host element the source as an array.
const expectImage = (el: ReturnType<typeof screen.getByTestId>, source: number) => expect(el).toHaveProp('source', [source]);

describe('walk header', () => {
  test('shows the mode and time, the headline and the route', async () => {
    await renderWithState(<TodayScreen />, { onboarded: true });
    expect(screen.getByText('Walking · 5:40 PM')).toHaveStyle(type.label);
    expect(screen.getByText('On your way home.')).toHaveStyle({ ...type.headline, marginTop: 6 });
    expect(screen.getByText('Gym → Home · 10 min left')).toHaveStyle(type.muted);
  });
});

describe('hero card', () => {
  test('shows the Diet Coke nudge', async () => {
    await renderWithState(<TodayScreen />, { onboarded: true });
    for (const t of ['On your route', 'Diet Coke', 'You usually buy it every 5 days. Last order 6 days ago.',
      'Days since last order', '6 days', 'Village Hyper Market', '2 min ahead · +1 min walking'])
      expect(screen.getAllByText(t).length).toBeGreaterThan(0);
  });

  test('is a raised card with the hero radius, tinted by the product', async () => {
    await renderWithState(<TodayScreen />, { onboarded: true });
    expect(screen.getByTestId('hero-card')).toHaveStyle({
      backgroundColor: productTints.drink, borderRadius: radii.hero, padding: 24, marginTop: 24, ...elevation.raised,
    });
  });

  test('has an on-route chip, the large 3D product and the name as its headline', async () => {
    await renderWithState(<TodayScreen />, { onboarded: true });
    const hero = within(screen.getByTestId('hero-card'));
    expect(hero.getByText('On your route')).toHaveStyle(uiType.chip);
    expect(hero.getByTestId('chip-dot')).toHaveStyle({ backgroundColor: colors.onRoute });
    const product = hero.getByTestId('hero-product');
    expect(product).toHaveStyle({ width: 148, height: 148 });
    expectImage(product, productImages.drink);
    expect(hero.getByText('Diet Coke')).toHaveStyle(type.title);
    expect(hero.getByText('You usually buy it every 5 days. Last order 6 days ago.')).toHaveStyle(type.muted);
  });

  test('meter shows days since the last order, coral past the usual gap (D5)', async () => {
    await renderWithState(<TodayScreen />, { onboarded: true });
    expect(screen.getByText('Days since last order')).toHaveStyle(type.label);
    expect(screen.getByText('6 days')).toHaveStyle({ ...type.small, color: colors.ink });
    expect(screen.getAllByTestId('meter-on')).toHaveLength(6);
    expect(meterColors()).toEqual([...Array(5).fill(colors.ink), colors.runningLow]);
  });

  test('frosted shop row: translucent white pill with a white shop circle (D1)', async () => {
    await renderWithState(<TodayScreen />, { onboarded: true });
    expect(screen.getByTestId('shop-row')).toHaveStyle({
      marginTop: 20, borderRadius: radii.inner, backgroundColor: colors.frost, borderWidth: 1,
      borderColor: colors.frostBorder, padding: 12, flexDirection: 'row',
    });
    expect(screen.getByTestId('shop-circle')).toHaveStyle({ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.card });
    const icon = screen.getByTestId('shop-icon');
    expect(icon).toHaveStyle({ width: 32, height: 32 });
    expectImage(icon, placeImages.shop);
    const row = within(screen.getByTestId('shop-row'));
    expect(row.getByText('Village Hyper Market')).toHaveStyle(type.heading);
    expect(row.getByText('2 min ahead · +1 min walking')).toHaveStyle(type.small);
  });

  test('copy, tint and meter are built from the nudged item and shop', async () => {
    await renderWithState(<TodayScreen />, {
      onboarded: true,
      nudge: { itemId: 'eggs', shop: { id: 'daily-needs', name: 'Daily Needs', minutesAhead: 4, detourMinutes: 2 } },
    });
    expect(screen.getByText('Eggs')).toBeTruthy();
    expect(screen.getByText('You usually buy it every 7 days. Last order 6 days ago.')).toBeTruthy();
    expect(screen.getByTestId('hero-card')).toHaveStyle({ backgroundColor: productTints.eggs });
    expectImage(screen.getByTestId('hero-product'), productImages.eggs);
    expect(meterColors()).toEqual(Array(6).fill(colors.ink));
    expect(screen.getAllByText('Daily Needs').length).toBeGreaterThan(0);
    expect(screen.getByText('4 min ahead · +2 min walking')).toBeTruthy();
  });

  test('products without a spec tint use the neutral tint (D2)', async () => {
    await renderWithState(<TodayScreen />, { onboarded: true, nudge: { itemId: 'snacks', shop: { id: 'village-hyper-market', name: 'Village Hyper Market', minutesAhead: 2, detourMinutes: 1 } } });
    expect(screen.getByTestId('hero-card')).toHaveStyle({ backgroundColor: neutralTint });
    expect(screen.getByText('You usually buy it every 30 days. Last order 25 days ago.')).toBeTruthy();
    expect(screen.getByText('25 days')).toBeTruthy();
    expect(screen.getAllByTestId('meter-on')).toHaveLength(6);
  });

  test('reads naturally for a one-day gap', async () => {
    const curd = { id: 'curd', name: 'Curd', kind: 'milk' as const, source: 'Zepto' as const,
      purchases: ['2026-11-23', '2026-11-24', '2026-11-25'] };
    await renderWithState(<TodayScreen />, {
      onboarded: true, items: [curd], nudge: { itemId: 'curd', shop: { id: 'village-hyper-market', name: 'Village Hyper Market', minutesAhead: 2, detourMinutes: 1 } },
    });
    expect(screen.getByText('You usually buy it every day. Last order 1 day ago.')).toBeTruthy();
    expect(screen.getByText('1 day')).toBeTruthy();
    expect(meterColors()).toEqual([colors.ink, ...Array(5).fill(colors.track)]);
  });
});

describe('route strip', () => {
  test('sits under the hero and labels Office, You, the shop and Home', async () => {
    await renderWithState(<TodayScreen />, { onboarded: true });
    expect(screen.getByTestId('today-route')).toHaveStyle({ marginTop: 16 });
    const route = within(screen.getByTestId('today-route'));
    for (const t of ['Gym', 'You', 'Village Hyper Market', 'Home']) expect(route.getByText(t)).toBeTruthy();
  });

  test('places You and the shop pin from the walk minutes', async () => {
    await renderWithState(<TodayScreen />, { onboarded: true });
    // 2 of 12 minutes walked → 17%; the shop is 2 minutes further → 4/12 → 33%.
    expect(screen.getByTestId('route-you')).toHaveStyle({ left: '17%' });
    expect(screen.getByTestId('route-shop')).toHaveStyle({ left: '33%' });
  });
});

describe('actions', () => {
  test("one coral I'll pick it up pill, then Not today and Never suggest side by side", async () => {
    await renderWithState(<TodayScreen />, { onboarded: true });
    expect(screen.getByTestId('today-actions')).toHaveStyle({ marginTop: 24 });
    expect(screen.getByRole('button', { name: "I'll pick it up" })).toHaveStyle({
      height: buttonHeight, borderRadius: radii.pill, backgroundColor: colors.accent,
    });
    expect(screen.getByTestId('today-secondary-actions')).toHaveStyle({ marginTop: 12, flexDirection: 'row', gap: 12 });
    expect(screen.getByRole('button', { name: 'Not today' })).toHaveStyle({ flex: 1, backgroundColor: colors.card, ...elevation.raised });
    expect(screen.getByRole('button', { name: 'Never suggest' })).toHaveStyle({ flex: 1, borderWidth: 1, borderColor: colors.hairline });
    expect(coralButtons()).toEqual(["I'll pick it up"]);
  });

  test("I'll pick it up records the pickup, then opens the confirmation", async () => {
    const { store } = await renderWithState(<TodayScreen />, { onboarded: true });
    let pickedWhenPushed: string | null = null;
    mockRouter.push.mockImplementation(() => {
      pickedWhenPushed = store.getState().lastPickedUp;
    });
    await fireEvent.press(screen.getByText("I'll pick it up"));
    expect(mockRouter.push).toHaveBeenCalledTimes(1);
    expect(mockRouter.push).toHaveBeenCalledWith('/picked-up');
    expect(pickedWhenPushed).toBe('diet-coke');
    const coke = store.getState().items.find((i) => i.id === 'diet-coke')!;
    expect(coke.purchases.at(-1)).toBe(store.getState().today);
  });

  test('picking up adds this walk to the week wins: 3 / ₹90 / 11 min (D3)', async () => {
    const { store } = await renderWithState(<TodayScreen />, { onboarded: true });
    await fireEvent.press(screen.getByText("I'll pick it up"));
    expect(store.getState().weekWins).toEqual({ deliveriesSkipped: 3, feesAvoided: 90, walkingMinutes: 11 });
  });

  test('Not today dismisses the nudge for this walk', async () => {
    const { store } = await renderWithState(<TodayScreen />, { onboarded: true });
    await fireEvent.press(screen.getByText('Not today'));
    expect(store.getState().dismissedWalkId).toBe(store.getState().walk.id);
    expect(screen.queryByTestId('hero-card')).toBeNull();
    expect(screen.queryByText("I'll pick it up")).toBeNull();
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  test('Never suggest stops nudging that item', async () => {
    const { store } = await renderWithState(<TodayScreen />, { onboarded: true });
    await fireEvent.press(screen.getByText('Never suggest'));
    expect(store.getState().neverSuggest).toEqual(['diet-coke']);
    expect(screen.queryByTestId('hero-card')).toBeNull();
    expect(screen.queryByText('Never suggest')).toBeNull();
  });
});

describe('calm empty state', () => {
  test('Not today shows the calm empty state, and replay brings it back', async () => {
    await renderWithState(<TodayScreen />, { onboarded: true });
    await fireEvent.press(screen.getByText('Not today'));
    expect(screen.getByText('Nothing to grab today.')).toBeTruthy();
    expect(screen.queryByText("I'll pick it up")).toBeNull();
    await fireEvent.press(screen.getByText('Replay demo walk'));
    expect(screen.getByText('Diet Coke')).toBeTruthy();
  });

  test('Never suggest also clears the nudge', async () => {
    await renderWithState(<TodayScreen />, { onboarded: true });
    await fireEvent.press(screen.getByText('Never suggest'));
    expect(screen.getByText('Nothing to grab today.')).toBeTruthy();
  });

  test('keeps the walk header and shows a flat white card with a check', async () => {
    await renderWithState(<TodayScreen />, { onboarded: true, dismissedWalkId: 'walk-demo-1' });
    for (const t of ['Walking · 5:40 PM', 'On your way home.', 'Gym → Home · 10 min left'])
      expect(screen.getByText(t)).toBeTruthy();
    const card = screen.getByTestId('today-empty');
    expect(card).toHaveStyle({ backgroundColor: colors.card, borderRadius: radii.hero, padding: 28, marginTop: 24, alignItems: 'center' });
    expect(card).not.toHaveStyle(elevation.raised);
    const empty = within(card);
    const check = empty.getByTestId('empty-check');
    expect(check).toHaveStyle({ width: 72, height: 72 });
    expectImage(check, placeImages.check);
    expect(empty.getByText('Nothing to grab today.')).toHaveStyle({ ...type.title, textAlign: 'center' });
    expect(empty.getByText('Nothing you buy is running low on this route. Enjoy the walk.')).toHaveStyle({
      ...type.muted, textAlign: 'center',
    });
    expect(screen.queryByTestId('today-route')).toBeNull();
  });

  test('See small wins is a quiet pill that opens Small wins', async () => {
    await renderWithState(<TodayScreen />, { onboarded: true, dismissedWalkId: 'walk-demo-1' });
    const wins = screen.getByRole('button', { name: 'See small wins' });
    expect(wins).toHaveStyle({ height: buttonHeight, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.hairline });
    await fireEvent.press(wins);
    expect(mockRouter.push).toHaveBeenCalledWith('/wins');
  });

  test('Replay demo walk is a small text button (D4)', async () => {
    const { store } = await renderWithState(<TodayScreen />, { onboarded: true, dismissedWalkId: 'walk-demo-1' });
    expect(screen.getByText('Replay demo walk')).toHaveStyle(type.small);
    await fireEvent.press(screen.getByRole('button', { name: 'Replay demo walk' }));
    expect(store.getState().dismissedWalkId).toBeNull();
    expect(screen.getByTestId('hero-card')).toBeTruthy();
  });

  test('uses no coral', async () => {
    await renderWithState(<TodayScreen />, { onboarded: true, dismissedWalkId: 'walk-demo-1' });
    expect(coralButtons()).toEqual([]);
    expect(screen.queryByTestId('route-shop')).toBeNull();
  });
});
