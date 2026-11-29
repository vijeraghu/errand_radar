// Shared test helpers. Lives outside __tests__/ so Jest does not run it as a suite (A3).
// Import it before the component under test so the expo-router mock is registered first.
import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppStateProvider, type AppState } from '@/state/app-state';
import { createInitialState, createStore } from '@/state/store';

export const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
  navigate: jest.fn(),
  dismiss: jest.fn(),
  canGoBack: jest.fn(() => true),
};

// Fresh call counts for every test in any file that imports this module.
beforeEach(() => Object.values(mockRouter).forEach((fn) => fn.mockClear()));

jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  useRouter: () => mockRouter,
  router: mockRouter,
}));

export const testMetrics = {
  frame: { x: 0, y: 0, width: 412, height: 915 },
  insets: { top: 24, left: 0, right: 0, bottom: 16 },
};

/**
 * Renders UI inside SafeAreaProvider + AppStateProvider. The result also carries the `store`,
 * so tests can read state (e.g. `result.store.getState().onboarded`) or dispatch directly.
 */
export async function renderWithState(ui: ReactElement, initial?: Partial<AppState>) {
  const store = createStore(createInitialState(initial));
  const result = await render(
    <SafeAreaProvider initialMetrics={testMetrics}>
      <AppStateProvider store={store}>{ui}</AppStateProvider>
    </SafeAreaProvider>,
  );
  return Object.assign(result, { store });
}

/**
 * Current Reanimated animated props of an animated svg element (e.g. the RefillRing arc).
 * svg components don't pass `jestAnimatedProps` down to the host element, so read it from the
 * nearest animated-component fiber above the host.
 */
export function animatedPropsOf(host: { unstable_fiber?: unknown }): Record<string, unknown> {
  type F = { memoizedProps?: { jestAnimatedProps?: { value: Record<string, unknown> } }; return: F | null };
  let fiber = host.unstable_fiber as F | null;
  while (fiber && !fiber.memoizedProps?.jestAnimatedProps) fiber = fiber.return;
  return { ...fiber?.memoizedProps?.jestAnimatedProps?.value };
}
