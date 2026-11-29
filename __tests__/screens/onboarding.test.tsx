// Task 9: First run (S7), with amendments C1, D1 and D6 applied.
import { fireEvent, screen, within } from '@testing-library/react-native';
import { Text } from 'react-native';

import { renderWithState } from '../../test/test-utils';
// After test-utils, so its expo-router mock is registered first. This also loads the router matchers
// (toHavePathname) and Expo Router's Reanimated mock for this file; no test here reads animated values.
import { renderRouter } from 'expo-router/testing-library';
import OnboardingScreen from '@/screens/onboarding/OnboardingScreen';
import { buttonHeight, colors, elevation, radii, type } from '@/theme/tokens';

const STEP1_BODY =
  'Pick the apps you order from. Errand Radar learns what you buy from your past orders. It never orders anything.';

describe('step 1: connect order history', () => {
  test('shows the step header, the honest copy (D1) and the three apps', async () => {
    await renderWithState(<OnboardingScreen />);
    expect(screen.getByText('Step 1 of 3')).toHaveStyle(type.label);
    expect(screen.getByRole('button', { name: 'Skip' })).toBeOnTheScreen();
    expect(screen.getByText('Skip')).toHaveStyle(type.small);
    expect(screen.getByText('Connect your order history.')).toHaveStyle(type.headline);
    expect(screen.getByText(STEP1_BODY)).toHaveStyle(type.muted);
    expect(screen.getByTestId('step-icon')).toHaveStyle({ width: 96, height: 96 });

    const sources = screen.getByTestId('sources-card');
    expect(sources).toHaveStyle({ backgroundColor: colors.card, borderRadius: radii.card, ...elevation.raised });
    for (const name of ['Blinkit', 'Instamart', 'Zepto']) {
      expect(within(sources).getByText(name)).toBeOnTheScreen();
      expect(within(sources).getByRole('switch', { name })).toBeOnTheScreen();
    }

    const cta = screen.getByRole('button', { name: 'Continue' });
    expect(cta).toHaveStyle({ backgroundColor: colors.accent });
  });

  test('three 24×6 pill step dots: the current one ink, the others track', async () => {
    await renderWithState(<OnboardingScreen />);
    const dots = screen.getAllByTestId('step-dot');
    expect(dots).toHaveLength(3);
    for (const dot of dots) expect(dot).toHaveStyle({ width: 24, height: 6, borderRadius: radii.pill });
    expect(dots[0]).toHaveStyle({ backgroundColor: colors.ink });
    expect(dots[1]).toHaveStyle({ backgroundColor: colors.track });
    expect(dots[2]).toHaveStyle({ backgroundColor: colors.track });
  });

  test('the app rows are inset 20 inside the card without mixing padding shorthands (web-safe)', async () => {
    await renderWithState(<OnboardingScreen />);
    expect(screen.getByTestId('sources-card')).toHaveStyle({ padding: 0 });
    expect(screen.getByTestId('sources-rows')).toHaveStyle({ paddingHorizontal: 20, paddingVertical: 4 });
  });

  test('each app toggle shows and sets its source in state (D1)', async () => {
    const { store } = await renderWithState(<OnboardingScreen />, {
      sources: { blinkit: true, instamart: false, zepto: true },
    });
    expect(screen.getByRole('switch', { name: 'Blinkit' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Instamart' })).not.toBeChecked();
    expect(screen.getByRole('switch', { name: 'Zepto' })).toBeChecked();

    await fireEvent.press(screen.getByRole('switch', { name: 'Blinkit' }));
    expect(store.getState().sources.blinkit).toBe(false);
    expect(screen.getByRole('switch', { name: 'Blinkit' })).not.toBeChecked();

    await fireEvent.press(screen.getByRole('switch', { name: 'Instamart' }));
    expect(store.getState().sources.instamart).toBe(true);
    expect(screen.getByRole('switch', { name: 'Instamart' })).toBeChecked();
  });
});

describe('step 2: anything else to buy', () => {
  test('Continue moves to step 2 with the add field', async () => {
    await renderWithState(<OnboardingScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));

    expect(screen.getByText('Step 2 of 3')).toBeOnTheScreen();
    const dots = screen.getAllByTestId('step-dot');
    expect(dots[0]).toHaveStyle({ backgroundColor: colors.track });
    expect(dots[1]).toHaveStyle({ backgroundColor: colors.ink });
    expect(screen.queryByText('Connect your order history.')).not.toBeOnTheScreen();
    expect(screen.getByText('Anything else to buy?')).toHaveStyle(type.headline);
    expect(screen.getByText('Add things you pick up in shops, not online.')).toHaveStyle(type.muted);
    expect(screen.getByTestId('step-icon')).toHaveStyle({ width: 96, height: 96 });
    expect(screen.getByPlaceholderText('Add something to buy…')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Add to list' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeOnTheScreen();
  });

  test('added notes go on the list and show as chips', async () => {
    const { store } = await renderWithState(<OnboardingScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));

    await fireEvent.changeText(screen.getByPlaceholderText('Add something to buy…'), 'Bulbs');
    await fireEvent.press(screen.getByRole('button', { name: 'Add to list' }));

    expect(store.getState().items.find((i) => i.name === 'Bulbs')?.source).toBe('My notes');
    const chips = screen.getAllByTestId('note-chip');
    expect(chips.map((c) => within(c).getByText(/.+/).props.children)).toEqual(['Shampoo', 'Bulbs']);
    expect(screen.getByPlaceholderText('Add something to buy…').props.value).toBe('');
  });
});

describe('step 3: pin Home and Office', () => {
  async function renderStep3() {
    const result = await renderWithState(<OnboardingScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    return result;
  }

  test('shows two place cards to pin and the Start walking button', async () => {
    await renderStep3();
    expect(screen.getByText('Step 3 of 3')).toBeOnTheScreen();
    expect(screen.getAllByTestId('step-dot')[2]).toHaveStyle({ backgroundColor: colors.ink });
    expect(screen.getByText('Pin Home and Office.')).toHaveStyle(type.headline);
    expect(screen.getByText('Nudges only happen on the walk between them.')).toHaveStyle(type.muted);
    expect(screen.getByTestId('step-icon')).toHaveStyle({ width: 96, height: 96 });

    for (const [id, label] of [['home', 'Home'], ['office', 'Office']] as const) {
      const card = screen.getByTestId(`pin-${id}`);
      expect(card).toHaveStyle({ backgroundColor: colors.card, borderRadius: radii.card, ...elevation.raised });
      expect(within(card).getByTestId('place-icon')).toHaveStyle({ width: 40, height: 40 });
      expect(within(card).getByText(label)).toHaveStyle(type.heading);
      expect(within(card).getByRole('button', { name: `Pin ${label}` })).toHaveStyle({
        backgroundColor: colors.card,
        ...elevation.raised,
      });
      expect(within(card).queryByText('Pinned')).not.toBeOnTheScreen();
    }
    expect(screen.queryByText('Koramangala, Bengaluru')).not.toBeOnTheScreen();

    expect(screen.queryByRole('button', { name: 'Continue' })).not.toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Start walking' })).toHaveStyle({ backgroundColor: colors.accent });
  });

  test('Pin Home turns into a Pinned chip and the address; Office pins on its own', async () => {
    await renderStep3();
    await fireEvent.press(screen.getByRole('button', { name: 'Pin Home' }));

    const home = screen.getByTestId('pin-home');
    expect(within(home).queryByRole('button', { name: 'Pin Home' })).not.toBeOnTheScreen();
    expect(within(home).getByText('Pinned')).toBeOnTheScreen();
    expect(within(home).getByTestId('chip-dot')).toHaveStyle({ backgroundColor: colors.onRoute });
    expect(within(home).getByText('Koramangala, Bengaluru')).toHaveStyle(type.small);

    const office = screen.getByTestId('pin-office');
    expect(within(office).getByRole('button', { name: 'Pin Office' })).toBeOnTheScreen();
    expect(within(office).queryByText('27th Main, HSR Layout')).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Pin Office' }));
    expect(within(screen.getByTestId('pin-office')).getByText('Pinned')).toBeOnTheScreen();
    expect(within(screen.getByTestId('pin-office')).getByText('27th Main, HSR Layout')).toBeOnTheScreen();
  });
});

describe('step 3 layout', () => {
  test('the pin button and the Pinned chip share a 56px centred slot, so the card keeps its height', async () => {
    await renderWithState(<OnboardingScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    const slot = () => within(screen.getByTestId('pin-home')).getByTestId('pin-action');
    expect(slot()).toHaveStyle({ height: buttonHeight, justifyContent: 'center' });
    expect(within(slot()).getByRole('button', { name: 'Pin Home' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Pin Home' }));
    expect(slot()).toHaveStyle({ height: buttonHeight, justifyContent: 'center' });
    expect(within(slot()).getByText('Pinned')).toBeOnTheScreen();
  });
});

describe('finishing first run (C1, D6)', () => {
  test('walks through the three steps; Start walking marks onboarded', async () => {
    const { store } = await renderWithState(<OnboardingScreen />);
    expect(screen.getByText('Connect your order history.')).toBeOnTheScreen();
    for (const t of ['Blinkit', 'Instamart', 'Zepto']) expect(screen.getByText(t)).toBeOnTheScreen();
    await fireEvent.press(screen.getByText('Continue'));
    expect(screen.getByText('Anything else to buy?')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByPlaceholderText('Add something to buy…'), 'Bulbs');
    await fireEvent.press(screen.getByLabelText('Add to list'));
    expect(screen.getByText('Bulbs')).toBeOnTheScreen();
    await fireEvent.press(screen.getByText('Continue'));
    expect(screen.getByText('Pin Home and Office.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByText('Pin Home'));
    expect(screen.getByText('Koramangala, Bengaluru')).toBeOnTheScreen();
    expect(store.getState().onboarded).toBe(false);

    await fireEvent.press(screen.getByText('Start walking'));
    expect(store.getState().onboarded).toBe(true);
  });

  test.each([1, 2, 3])('Skip on step %i marks onboarded', async (n) => {
    const { store } = await renderWithState(<OnboardingScreen />);
    for (let i = 1; i < n; i++) await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText(`Step ${n} of 3`)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Skip' }));
    expect(store.getState().onboarded).toBe(true);
  });

  test('in the real app shell, Skip lands on Today (Stack.Protected moves the user)', async () => {
    const stub = (text: string) => {
      const Stub = () => <Text>{text}</Text>;
      return Stub;
    };
    // Only First run is the real screen; the other leaves are stubs owned by their own tests.
    await renderRouter({
      appDir: 'src/app',
      overrides: {
        '(tabs)/index': stub('Today stub'),
        '(tabs)/list': stub('List stub'),
        '(tabs)/finds': stub('Finds stub'),
        '(tabs)/places': stub('Places stub'),
        'picked-up': stub('Picked up stub'),
        wins: stub('Wins stub'),
        about: stub('About stub'),
      },
    });
    expect(screen).toHavePathname('/onboarding');
    expect(screen.getByText('Connect your order history.')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Skip' }));
    expect(screen).toHavePathname('/');
    expect(screen.getByText('Today stub')).toBeOnTheScreen();
    expect(screen.queryByText('Connect your order history.')).not.toBeOnTheScreen();
  });
});
