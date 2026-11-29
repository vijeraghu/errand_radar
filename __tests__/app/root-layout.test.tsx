// C2: the root layout waits for fonts, then hides the splash. A font error must not freeze the splash,
// which useAppFonts() covers (it returns loaded || !!error; see __tests__/theme/fonts.test.tsx).
import * as SplashScreen from 'expo-splash-screen';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Text } from 'react-native';

import { useAppFonts } from '@/theme/fonts';

jest.mock('@/theme/fonts', () => ({ ...jest.requireActual('@/theme/fonts'), useAppFonts: jest.fn() }));
jest.mock('expo-splash-screen', () => ({
  ...jest.requireActual('expo-splash-screen'),
  hide: jest.fn(),
  preventAutoHideAsync: jest.fn(() => Promise.resolve(true)),
}));
const mockUseAppFonts = useAppFonts as jest.Mock;
const hide = SplashScreen.hide as jest.Mock;

const shell = { appDir: 'src/app', overrides: { onboarding: () => <Text>First run stub</Text> } };

beforeEach(() => jest.clearAllMocks());

test('renders nothing and keeps the splash up while fonts load', async () => {
  mockUseAppFonts.mockReturnValue(false);
  await renderRouter(shell);
  expect(screen.queryAllByText(/.+/)).toHaveLength(0); // no screen at all, not just no First run
  expect(hide).not.toHaveBeenCalled();
});

test('hides the splash and renders once fonts are ready', async () => {
  mockUseAppFonts.mockReturnValue(true);
  await renderRouter(shell);
  expect(screen.getByText('First run stub')).toBeOnTheScreen();
  expect(hide).toHaveBeenCalled();
});
