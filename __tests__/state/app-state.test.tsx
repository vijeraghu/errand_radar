import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { daysSinceLast } from '@/data/status';
import { AppStateProvider, useAppState, useNudge } from '@/state/app-state';
import { createInitialState, createStore } from '@/state/store';

const wrapper = ({ children }: { children: ReactNode }) => <AppStateProvider>{children}</AppStateProvider>;
const useBoth = () => ({ s: useAppState(), n: useNudge() });

test('nudges Diet Coke at Village Hyper Market by default', async () => {
  const { result } = await renderHook(useBoth, { wrapper });
  expect(result.current.n?.item.name).toBe('Diet Coke');
  expect(result.current.n?.shop.name).toBe('Village Hyper Market');
});

test('Not today hides the nudge for this walk', async () => {
  const { result } = await renderHook(useBoth, { wrapper });
  await act(async () => result.current.s.dismissForWalk());
  expect(result.current.n).toBeNull();
});

test('Never suggest hides that item', async () => {
  const { result } = await renderHook(useBoth, { wrapper });
  await act(async () => result.current.s.neverSuggestItem('diet-coke'));
  expect(result.current.n).toBeNull();
  expect(result.current.s.neverSuggest).toContain('diet-coke');
});

test('picking up resets the refill clock', async () => {
  const { result } = await renderHook(useBoth, { wrapper });
  await act(async () => result.current.s.pickUp('diet-coke'));
  const coke = result.current.s.items.find((i) => i.id === 'diet-coke')!;
  expect(daysSinceLast(coke, result.current.s.today)).toBe(0);
  expect(result.current.s.lastPickedUp).toBe('diet-coke');
  expect(result.current.n).toBeNull();
});

test('adding a note puts it on the list', async () => {
  const { result } = await renderHook(useBoth, { wrapper });
  await act(async () => result.current.s.addNote('  Dish soap '));
  await act(async () => result.current.s.addNote('   '));
  const added = result.current.s.items.filter((i) => i.source === 'My notes');
  expect(added.map((i) => i.name)).toEqual(['Shampoo', 'Dish soap']);
  expect(added[1].kind).toBe('soap');
});

test('replay demo walk brings the nudge back', async () => {
  const { result } = await renderHook(useBoth, { wrapper });
  await act(async () => result.current.s.dismissForWalk());
  await act(async () => result.current.s.replayDemoWalk());
  expect(result.current.n?.item.name).toBe('Diet Coke');
});

test('every action is exposed', async () => {
  const { result } = await renderHook(useBoth, { wrapper });
  await act(async () => {
    result.current.s.setPhoto('file:///p.jpg');
    result.current.s.completeOnboarding();
    result.current.s.setSource('zepto', false);
    result.current.s.setSettings({ maxDetourMinutes: 5 });
  });
  expect(result.current.s.photoUri).toBe('file:///p.jpg');
  expect(result.current.s.onboarded).toBe(true);
  expect(result.current.s.sources.zepto).toBe(false);
  expect(result.current.s.settings.maxDetourMinutes).toBe(5);
});

test('initial overrides the starting state', async () => {
  const { result } = await renderHook(useBoth, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <AppStateProvider initial={{ onboarded: true, dismissedWalkId: 'walk-demo-1' }}>{children}</AppStateProvider>
    ),
  });
  expect(result.current.s.onboarded).toBe(true);
  expect(result.current.n).toBeNull();
});

test('a given store is shared, and dispatching outside React updates the hooks', async () => {
  const store = createStore(createInitialState());
  const { result } = await renderHook(useBoth, {
    wrapper: ({ children }: { children: ReactNode }) => <AppStateProvider store={store}>{children}</AppStateProvider>,
  });
  await act(async () => store.dispatch({ type: 'dismissForWalk' }));
  expect(result.current.n).toBeNull();
  await act(async () => result.current.s.completeOnboarding());
  expect(store.getState().onboarded).toBe(true);
});

test('each provider gets its own store', async () => {
  const first = await renderHook(useBoth, { wrapper });
  await act(async () => first.result.current.s.dismissForWalk());
  const second = await renderHook(useBoth, { wrapper });
  expect(second.result.current.n?.item.name).toBe('Diet Coke');
});

test('useAppState outside the provider explains the mistake', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  await expect(renderHook(() => useAppState())).rejects.toThrow(/AppStateProvider/);
  jest.mocked(console.error).mockRestore();
});
