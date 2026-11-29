// App state as a plain store, usable outside React (geofence and notification handlers
// in later milestones call getState/dispatch directly). React binds to it in app-state.tsx.
import {
  DELIVERY_FEE, DEMO_TODAY, monthWins, nudgeSettings, sampleItems, sampleNudge, walk, weekWins,
} from '@/data/mock';
import { kindFor, statusFor } from '@/data/status';
import type { Item, MonthWins, Nudge, NudgeSettings, QuietHours, Shop, SourceId, Walk, Wins } from '@/data/types';

export interface AppState {
  today: string;
  items: Item[];
  walk: Walk & { id: string };
  nudge: Nudge;
  /** "Not today" or a pickup dismisses the nudge for this walk id. */
  dismissedWalkId: string | null;
  neverSuggest: string[];
  lastPickedUp: string | null;
  photoUri: string | null;
  onboarded: boolean;
  sources: Record<SourceId, boolean>;
  settings: NudgeSettings;
  weekWins: Wins;
  monthWins: MonthWins;
  noteCounter: number;
}

export type SettingsPatch = Partial<Omit<NudgeSettings, 'quietHours'>> & { quietHours?: Partial<QuietHours> };

export type Action =
  | { type: 'addNote'; name: string }
  | { type: 'dismissForWalk' }
  | { type: 'neverSuggestItem'; itemId: string }
  | { type: 'pickUp'; itemId: string }
  | { type: 'setPhoto'; uri: string | null }
  | { type: 'completeOnboarding' }
  | { type: 'replayDemoWalk' }
  | { type: 'setSource'; id: SourceId; on: boolean }
  | { type: 'setSettings'; patch: SettingsPatch };

/** The parts of the state that "Replay demo walk" puts back to the sample values. */
function demoWalkState() {
  return {
    walk,
    nudge: sampleNudge,
    dismissedWalkId: null,
    neverSuggest: [],
    lastPickedUp: null,
    photoUri: null,
    weekWins,
    monthWins,
  };
}

export function createInitialState(overrides: Partial<AppState> = {}): AppState {
  return {
    today: DEMO_TODAY,
    items: sampleItems,
    ...demoWalkState(),
    onboarded: false,
    sources: { blinkit: true, instamart: true, zepto: true },
    settings: nudgeSettings,
    noteCounter: 0,
    ...overrides,
  };
}

const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function addWin<W extends Wins>(wins: W, detourMinutes: number): W {
  return {
    ...wins,
    deliveriesSkipped: wins.deliveriesSkipped + 1,
    feesAvoided: wins.feesAvoided + DELIVERY_FEE,
    walkingMinutes: wins.walkingMinutes + 2 * detourMinutes,
  };
}

function countTopItem(topItems: MonthWins['topItems'], itemId: string): MonthWins['topItems'] {
  const counted = topItems.some((t) => t.itemId === itemId)
    ? topItems.map((t) => (t.itemId === itemId ? { ...t, count: t.count + 1 } : t))
    : [...topItems, { itemId, count: 1 }];
  return counted.map((t, i) => ({ t, i })).sort((a, b) => b.t.count - a.t.count || a.i - b.i).map(({ t }) => t);
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'addNote': {
      const name = action.name.trim();
      const taken = state.items.some((i) => i.name.toLowerCase() === name.toLowerCase());
      if (!name || taken) return state;
      const n = state.noteCounter + 1;
      const note: Item = { id: `note-${slug(name)}-${n}`, name, kind: kindFor(name), source: 'My notes', purchases: [] };
      return { ...state, items: [...state.items, note], noteCounter: n };
    }
    case 'dismissForWalk':
      return { ...state, dismissedWalkId: state.walk.id };
    case 'neverSuggestItem':
      if (state.neverSuggest.includes(action.itemId)) return state;
      return { ...state, neverSuggest: [...state.neverSuggest, action.itemId] };
    case 'pickUp': {
      if (!state.items.some((i) => i.id === action.itemId)) return state;
      const detour = state.nudge.shop.detourMinutes;
      return {
        ...state,
        items: state.items.map((i) => (i.id === action.itemId ? { ...i, purchases: [...i.purchases, state.today] } : i)),
        lastPickedUp: action.itemId,
        dismissedWalkId: state.walk.id,
        weekWins: addWin(state.weekWins, detour),
        monthWins: { ...addWin(state.monthWins, detour), topItems: countTopItem(state.monthWins.topItems, action.itemId) },
      };
    }
    case 'setPhoto':
      return { ...state, photoUri: action.uri };
    case 'completeOnboarding':
      return { ...state, onboarded: true };
    case 'replayDemoWalk': {
      const sampleIds = new Set(sampleItems.map((i) => i.id));
      const added = state.items.filter((i) => !sampleIds.has(i.id));
      return { ...state, ...demoWalkState(), items: [...sampleItems, ...added] };
    }
    case 'setSource':
      return { ...state, sources: { ...state.sources, [action.id]: action.on } };
    case 'setSettings': {
      const { quietHours, ...rest } = action.patch;
      return {
        ...state,
        settings: { ...state.settings, ...rest, quietHours: { ...state.settings.quietHours, ...quietHours } },
      };
    }
  }
}

/** The one nudge for this walk, or null if dismissed, never-suggested, or not due. */
export function selectNudge(state: AppState): { item: Item; shop: Shop } | null {
  if (state.dismissedWalkId === state.walk.id) return null;
  const item = state.items.find((i) => i.id === state.nudge.itemId);
  if (!item || state.neverSuggest.includes(item.id)) return null;
  const status = statusFor(item, state.today);
  if (status !== 'running-low' && status !== 'due-soon') return null;
  return { item, shop: state.nudge.shop };
}

export interface Store {
  getState(): AppState;
  dispatch(action: Action): void;
  subscribe(listener: () => void): () => void;
}

export function createStore(initial: AppState = createInitialState()): Store {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    getState: () => state,
    dispatch(action) {
      const next = reducer(state, action);
      if (next === state) return;
      state = next;
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
