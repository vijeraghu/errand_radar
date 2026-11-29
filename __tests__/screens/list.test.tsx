import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { processColor } from 'react-native';

import { animatedPropsOf, renderWithState } from '../../test/test-utils';
import type { Item } from '@/data/types';
import ListScreen from '@/screens/list/ListScreen';
import { colors, elevation, radii, type } from '@/theme/tokens';

const itemNames = () => screen.getAllByTestId('item-name').map((n) => n.props.children);

test('lists items with status and source, urgent first', async () => {
  await renderWithState(<ListScreen />, { onboarded: true });
  expect(screen.getByText('6 things you buy')).toBeOnTheScreen();
  expect(screen.getByText('My list.')).toBeOnTheScreen();
  expect(screen.getByText("We keep an eye on these so you don't have to.")).toBeOnTheScreen();
  expect(screen.getByText('Probably running low')).toBeOnTheScreen();
  expect(screen.getAllByText('Due soon')).toHaveLength(2);
  expect(screen.getAllByText('Fine for now')).toHaveLength(2);
  expect(screen.getByText('On your list')).toBeOnTheScreen();
  for (const t of [
    'From Blinkit · every 5 days',
    'From Zepto · every 7 days',
    'From Instamart · every 30 days',
    'From my notes',
    'From Instamart · every 2 days',
    'From Blinkit · every 4 days',
  ])
    expect(screen.getByText(t)).toBeOnTheScreen();
  expect(itemNames()).toEqual(['Diet Coke', 'Eggs', 'Snacks', 'Shampoo', 'Toned milk', 'Brown bread']);
});

test('each item is a raised white card with a refill ring in its status colour', async () => {
  await renderWithState(<ListScreen />, { onboarded: true });
  expect(screen.getByTestId('item-list')).toHaveStyle({ gap: 12 });

  const cards = screen.getAllByTestId('item-card');
  expect(cards).toHaveLength(6);
  for (const card of cards)
    expect(card).toHaveStyle({ backgroundColor: colors.card, borderRadius: radii.card, padding: 16, ...elevation.raised });

  // Diet Coke 6/5 days, Eggs 6/7, Snacks 25/30, Shampoo unknown, milk 1/2, bread 2/4
  const rings = screen.getAllByTestId('refill-ring');
  expect(rings.map((r) => r.props.accessibilityValue.now)).toEqual([100, 86, 83, 0, 50, 50]);
  expect(rings[0]).toHaveStyle({ width: 64, height: 64 });
  expect(screen.getAllByTestId('refill-arc')[0].props.strokeWidth).toBe(5);
  expect(within(rings[0]).getByTestId('item-image')).toHaveStyle({ width: 34, height: 34 });

  const statusColours = [colors.runningLow, colors.dueSoon, colors.dueSoon, colors.muted, colors.onRoute, colors.onRoute];
  const arcStrokes = screen.getAllByTestId('refill-arc').map((a) => a.props.stroke);
  expect(arcStrokes).toEqual(statusColours.map((c) => ({ type: 0, payload: processColor(c) })));
  cards.forEach((card, i) => {
    // white card, so the status chip is the outlined pill to stay visible as a pill
    expect(within(card).getByTestId('status-chip')).toHaveStyle({ borderWidth: 1, borderColor: colors.hairline });
    expect(within(card).getByTestId('chip-dot')).toHaveStyle({ backgroundColor: statusColours[i] });
  });
});

test('uses the type scale for every line', async () => {
  await renderWithState(<ListScreen />, { onboarded: true });
  expect(screen.getByText('6 things you buy')).toHaveStyle(type.label);
  expect(screen.getByText('My list.')).toHaveStyle(type.headline);
  expect(screen.getByText("We keep an eye on these so you don't have to.")).toHaveStyle(type.muted);
  expect(screen.getByText('Diet Coke')).toHaveStyle(type.heading);
  expect(screen.getByText('From Blinkit · every 5 days')).toHaveStyle(type.small);
});

test('the headline is announced as a header', async () => {
  await renderWithState(<ListScreen />, { onboarded: true });
  expect(screen.getByRole('header', { name: 'My list.' })).toBeOnTheScreen();
});

test('refill rings fill up from empty when the list opens', async () => {
  jest.useFakeTimers();
  try {
    const c = 2 * Math.PI * ((64 - 5) / 2);
    await renderWithState(<ListScreen />, { onboarded: true });
    const cokeArc = screen.getAllByTestId('refill-arc')[0];
    expect(animatedPropsOf(cokeArc).strokeDashoffset).toBeCloseTo(c); // empty
    await act(async () => void jest.advanceTimersByTime(2000));
    expect(animatedPropsOf(cokeArc).strokeDashoffset).toBeCloseTo(0); // full: running low
  } finally {
    jest.useRealTimers();
  }
});

test('shows the usual gap in whole days', async () => {
  // gaps of 3 and 4 days: the average is 3.5
  const curd: Item = { id: 'curd', name: 'Curd', kind: 'milk', source: 'Zepto', purchases: ['2026-11-15', '2026-11-18', '2026-11-22'] };
  await renderWithState(<ListScreen />, { onboarded: true, items: [curd] });
  expect(screen.getByText('From Zepto · every 4 days')).toBeOnTheScreen();
});

test('reads naturally for a single item bought every day', async () => {
  const milk: Item = { id: 'milk', name: 'Toned milk', kind: 'milk', source: 'Instamart', purchases: ['2026-11-24', '2026-11-25', '2026-11-26'] };
  await renderWithState(<ListScreen />, { onboarded: true, items: [milk] });
  expect(screen.getByText('1 thing you buy')).toBeOnTheScreen();
  expect(screen.getByText('From Instamart · every day')).toBeOnTheScreen();
});

test('leaves the gap out when it rounds to zero days', async () => {
  // a same-day duplicate order: average gap 0, which counts as "on your list"
  const coke: Item = { id: 'coke', name: 'Diet Coke', kind: 'drink', source: 'Blinkit', purchases: ['2026-11-20', '2026-11-20'] };
  await renderWithState(<ListScreen />, { onboarded: true, items: [coke] });
  expect(screen.getByText('On your list')).toBeOnTheScreen();
  expect(screen.getByText('From Blinkit')).toBeOnTheScreen();
});

test('adding a note puts it on the list', async () => {
  const { store } = await renderWithState(<ListScreen />, { onboarded: true });
  await fireEvent.changeText(screen.getByPlaceholderText('Add something to buy…'), 'Dish soap');
  await fireEvent.press(screen.getByLabelText('Add to list'));
  expect(screen.getByText('Dish soap')).toBeOnTheScreen();
  expect(screen.getAllByText('On your list')).toHaveLength(2);
  expect(screen.getAllByText('From my notes')).toHaveLength(2);
  expect(screen.getByText('7 things you buy')).toBeOnTheScreen();
  // a new note sits with the other "on your list" items, ahead of the fine ones
  expect(itemNames()).toEqual(['Diet Coke', 'Eggs', 'Snacks', 'Shampoo', 'Dish soap', 'Toned milk', 'Brown bread']);
  expect(store.getState().items.at(-1)).toMatchObject({ name: 'Dish soap', source: 'My notes', purchases: [] });
});
