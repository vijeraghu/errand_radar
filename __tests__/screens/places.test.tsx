import { fireEvent, screen, within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { mockRouter, renderWithState } from '../../test/test-utils';
import PlacesScreen from '@/screens/places/PlacesScreen';
import { colors } from '@/theme/tokens';

const checked = (label: string) => {
  const el = screen.getByLabelText(label);
  return el.props.accessibilityState?.checked ?? el.props['aria-checked'];
};

const dotColor = (row: string) =>
  StyleSheet.flatten(within(screen.getByTestId(row)).getByTestId('chip-dot').props.style).backgroundColor;

test('shows pins, routes, sources and nudge settings', async () => {
  await renderWithState(<PlacesScreen />, { onboarded: true });
  for (const t of ['Places.', 'Home', 'Office', 'Routes it learned', 'Office → Home',
    'What it reads', 'Blinkit', 'Instamart', 'Zepto', 'Max extra walking', '3 min', 'One nudge per walk', 'Quiet hours',
    '9:30 PM – 8:00 AM'])
    expect(screen.getAllByText(t).length).toBeGreaterThan(0);
  for (const t of ['Your walk', 'Errand Radar only works on your walks between these places.', 'Gym', 'FitHub Gym, Koramangala 5th Block', 'Gym → Home', '27th Main, HSR Layout',
    '28 min · Weekdays, around 5:30 PM · from 23 walks', 'Home → Office', '26 min · Weekdays, around 9:15 AM · from 19 walks',
    'My notes', 'Your "to buy" list', 'Location', 'Only on your walks between these places', 'Nudges',
    'We only suggest a shop if the detour is under this.', 'About & licences'])
    expect(screen.getByText(t)).toBeTruthy();
  // Coral is only for the main button and the shop pin: none on Places.
  expect(JSON.stringify(screen.toJSON())).not.toContain(colors.accent);
});

test('Home and Office are pinned with a green chip', async () => {
  await renderWithState(<PlacesScreen />, { onboarded: true });
  for (const row of ['place-home', 'place-office']) {
    expect(within(screen.getByTestId(row)).getByText('Pinned')).toBeTruthy();
    expect(dotColor(row)).toBe(colors.onRoute);
  }
});

test('"What it reads" shows On or Off from the order sources in state', async () => {
  await renderWithState(<PlacesScreen />, {
    onboarded: true,
    sources: { blinkit: true, instamart: false, zepto: true },
  });
  expect(within(screen.getByTestId('source-instamart')).getByText('Off')).toBeTruthy();
  expect(within(screen.getByTestId('source-instamart')).queryByTestId('chip-dot')).toBeNull();
  expect(within(screen.getByTestId('source-blinkit')).getByText('On')).toBeTruthy();
  expect(dotColor('source-blinkit')).toBe(colors.onRoute);
  expect(screen.getAllByText('On')).toHaveLength(4); // Blinkit, Zepto, My notes, Location
  expect(screen.getAllByText('Off')).toHaveLength(1);
});

test('nudge settings are read from state', async () => {
  await renderWithState(<PlacesScreen />, {
    onboarded: true,
    settings: { maxDetourMinutes: 7, oneNudgePerWalk: false, quietHours: { enabled: false, from: '10:00 PM', to: '7:00 AM' } },
  });
  expect(screen.getByText('7 min')).toBeTruthy();
  expect(screen.getByText('10:00 PM – 7:00 AM')).toBeTruthy();
  expect(screen.getByTestId('max-detour-slider').props.value).toBe(7);
  expect(checked('One nudge per walk')).toBe(false);
  expect(checked('Quiet hours')).toBe(false);
});

test('moving the slider to 5 shows 5 min and saves it', async () => {
  const { store } = await renderWithState(<PlacesScreen />, { onboarded: true });
  await fireEvent(screen.getByTestId('max-detour-slider'), 'valueChange', 5);
  expect(screen.getByText('5 min')).toBeTruthy();
  expect(screen.queryByText('3 min')).toBeNull();
  expect(store.getState().settings.maxDetourMinutes).toBe(5);
  expect(store.getState().settings.quietHours).toEqual({ enabled: true, from: '9:30 PM', to: '8:00 AM' });
});

test('the slider runs 1–10 whole minutes with an ink thumb and a visible track', async () => {
  await renderWithState(<PlacesScreen />, { onboarded: true });
  const slider = screen.getByTestId('max-detour-slider');
  expect(slider.props).toMatchObject({
    minimumValue: 1,
    maximumValue: 10,
    step: 1,
    minimumTrackTintColor: colors.ink,
    maximumTrackTintColor: colors.trackStrong,
    thumbTintColor: colors.ink,
    accessibilityLabel: 'Max extra walking',
  });
});

test('toggles flip and About opens', async () => {
  const { store } = await renderWithState(<PlacesScreen />, { onboarded: true });
  expect(checked('Quiet hours')).toBe(true);
  await fireEvent.press(screen.getByLabelText('Quiet hours'));
  expect(checked('Quiet hours')).toBe(false);
  expect(store.getState().settings.quietHours).toEqual({ enabled: false, from: '9:30 PM', to: '8:00 AM' });

  expect(checked('One nudge per walk')).toBe(true);
  await fireEvent.press(screen.getByLabelText('One nudge per walk'));
  expect(checked('One nudge per walk')).toBe(false);
  expect(store.getState().settings.oneNudgePerWalk).toBe(false);

  await fireEvent.press(screen.getByText('About & licences'));
  expect(mockRouter.push).toHaveBeenCalledWith('/about');
});

test('the Home pin shows just "Home", never the street address (privacy)', async () => {
  await renderWithState(<PlacesScreen />, { onboarded: true });
  expect(screen.queryByText('Koramangala, Bengaluru')).not.toBeOnTheScreen();
  expect(within(screen.getByTestId('place-home')).getByText('Home')).toBeOnTheScreen();
  expect(within(screen.getByTestId('place-office')).getByText('27th Main, HSR Layout')).toBeOnTheScreen();
});
