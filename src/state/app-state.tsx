import { createContext, use, useState, useSyncExternalStore, type ReactNode } from 'react';

import type { Item, Shop, SourceId } from '@/data/types';

import { type AppState, type SettingsPatch, type Store, createInitialState, createStore, selectNudge } from './store';

export type { AppState, SettingsPatch, Store } from './store';

export interface AppActions {
  /** Trims; ignores empty names and case-insensitive duplicates; source 'My notes'. */
  addNote(name: string): void;
  /** "Not today": hides the nudge for this walk. */
  dismissForWalk(): void;
  /** "Never suggest": hides this item's nudges for good. */
  neverSuggestItem(itemId: string): void;
  /** Buys it today, counts a small win, dismisses this walk. */
  pickUp(itemId: string): void;
  setPhoto(uri: string | null): void;
  completeOnboarding(): void;
  /** D4: brings the sample walk, nudge and wins back; keeps notes, sources, settings, onboarding. */
  replayDemoWalk(): void;
  setSource(id: SourceId, on: boolean): void;
  setSettings(patch: SettingsPatch): void;
}

interface Bound {
  store: Store;
  actions: AppActions;
}

const AppStateContext = createContext<Bound | null>(null);

function bind(store: Store): Bound {
  const { dispatch } = store;
  return {
    store,
    actions: {
      addNote: (name) => dispatch({ type: 'addNote', name }),
      dismissForWalk: () => dispatch({ type: 'dismissForWalk' }),
      neverSuggestItem: (itemId) => dispatch({ type: 'neverSuggestItem', itemId }),
      pickUp: (itemId) => dispatch({ type: 'pickUp', itemId }),
      setPhoto: (uri) => dispatch({ type: 'setPhoto', uri }),
      completeOnboarding: () => dispatch({ type: 'completeOnboarding' }),
      replayDemoWalk: () => dispatch({ type: 'replayDemoWalk' }),
      setSource: (id, on) => dispatch({ type: 'setSource', id, on }),
      setSettings: (patch) => dispatch({ type: 'setSettings', patch }),
    },
  };
}

/** Holds the in-memory app state. Creates its own store unless one is given. */
export function AppStateProvider({
  children,
  initial,
  store,
}: {
  children: ReactNode;
  initial?: Partial<AppState>;
  store?: Store;
}): React.JSX.Element {
  const [bound] = useState(() => bind(store ?? createStore(createInitialState(initial))));
  return <AppStateContext value={bound}>{children}</AppStateContext>;
}

function useBound(): Bound {
  const bound = use(AppStateContext);
  if (!bound) throw new Error('useAppState() and useNudge() must be used inside <AppStateProvider>.');
  return bound;
}

function useStoreState(): AppState {
  const { store } = useBound();
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}

export function useAppState(): AppState & AppActions {
  const { actions } = useBound();
  return { ...useStoreState(), ...actions };
}

/** The one nudge for this walk, or null (see selectNudge). */
export function useNudge(): { item: Item; shop: Shop } | null {
  return selectNudge(useStoreState());
}
