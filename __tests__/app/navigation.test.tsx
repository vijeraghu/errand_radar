// C9: the navigation shell, rendered with Expo Router's own test renderer.
// The real layouts in src/app are used. The leaf screens are replaced with small stubs so this test
// covers only the shell (first-run gate, tab bar, stack routes); each real screen has its own test.
import { Text } from 'react-native';
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library';

import { useAppState } from '@/state/app-state';

function OnboardingStub() {
  // C1: First run only calls completeOnboarding(); Stack.Protected moves the user to Today.
  const { completeOnboarding } = useAppState();
  return (
    <>
      <Text>First run stub</Text>
      <Text onPress={completeOnboarding}>Skip</Text>
    </>
  );
}

const stub = (text: string) => {
  const Stub = () => <Text>{text}</Text>;
  return Stub;
};

const leafScreens = {
  onboarding: OnboardingStub,
  '(tabs)/index': stub('Today stub'),
  '(tabs)/list': stub('My list.'),
  '(tabs)/finds': stub('Finds.'),
  '(tabs)/places': stub('Places.'),
  'picked-up': stub('Picked up.'),
  wins: stub('Small wins.'),
  about: stub('About stub'),
};

const shell = { appDir: 'src/app', overrides: leafScreens };

test('not onboarded: First run shows, without the tab bar', async () => {
  await renderRouter(shell);
  expect(screen).toHavePathname('/onboarding');
  expect(screen.getByText('First run stub')).toBeOnTheScreen();
  expect(screen.queryAllByRole('tab')).toHaveLength(0);
});

test('a tab link before onboarding still lands on First run', async () => {
  await renderRouter(shell, { initialUrl: '/list' });
  expect(screen).toHavePathname('/onboarding');
});

test('after Skip: Today, then the four tabs in order, and My list opens', async () => {
  await renderRouter(shell);
  await fireEvent.press(screen.getByText('Skip'));

  expect(screen).toHavePathname('/');
  expect(screen.getByText('Today stub')).toBeOnTheScreen();
  expect(screen.getAllByRole('tab').map((t) => t.props.accessibilityLabel)).toEqual(['Today', 'My list', 'Finds', 'Places']);
  expect(screen.getByRole('tab', { name: 'Today' })).toBeSelected();

  await fireEvent.press(screen.getByRole('tab', { name: 'My list' }));
  expect(screen).toHavePathname('/list');
  expect(screen.getByText('My list.')).toBeOnTheScreen();
  expect(screen.getByRole('tab', { name: 'My list' })).toBeSelected();
});

test('after onboarding, First run is no longer reachable and the stack screens are', async () => {
  await renderRouter(shell);
  await fireEvent.press(screen.getByText('Skip'));

  await testRouter.push('/wins');
  expect(screen.getByText('Small wins.')).toBeOnTheScreen();
  await testRouter.push('/about');
  await testRouter.push('/picked-up');
  expect(screen.getByText('Picked up.')).toBeOnTheScreen();

  // testRouter.replace would assert it landed on /onboarding; the guard sends it back to the app instead
  await act(() => router.replace('/onboarding'));
  expect(screen).toHavePathname('/');
  expect(screen.queryByText('First run stub')).not.toBeOnTheScreen();
});

test('the real route files load and start on First run', async () => {
  await renderRouter('./src/app');
  expect(screen).toHavePathname('/onboarding');
});
