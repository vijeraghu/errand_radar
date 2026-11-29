import { DEMO_TODAY, monthWins, nudgeSettings, sampleItems, sampleNudge, walk, weekWins } from '@/data/mock';
import { daysSinceLast } from '@/data/status';
import { type AppState, createInitialState, createStore, reducer, selectNudge } from '@/state/store';

const coke = (s: AppState) => s.items.find((i) => i.id === 'diet-coke')!;

describe('createInitialState', () => {
  test('starts from the sample data, not onboarded', () => {
    const s = createInitialState();
    expect(s.today).toBe(DEMO_TODAY);
    expect(s.items).toEqual(sampleItems);
    expect(s.walk).toEqual(walk);
    expect(s.nudge).toEqual(sampleNudge);
    expect(s.dismissedWalkId).toBeNull();
    expect(s.neverSuggest).toEqual([]);
    expect(s.lastPickedUp).toBeNull();
    expect(s.photoUri).toBeNull();
    expect(s.onboarded).toBe(false);
    expect(s.sources).toEqual({ blinkit: true, instamart: true, zepto: true });
    expect(s.settings).toEqual(nudgeSettings);
    expect(s.weekWins).toEqual(weekWins);
    expect(s.monthWins).toEqual(monthWins);
    expect(s.noteCounter).toBe(0);
  });

  test('applies overrides', () => {
    const s = createInitialState({ onboarded: true, lastPickedUp: 'eggs' });
    expect(s.onboarded).toBe(true);
    expect(s.lastPickedUp).toBe('eggs');
    expect(s.items).toEqual(sampleItems);
  });
});

describe('reducer', () => {
  test('addNote trims, guesses the kind and files it under My notes', () => {
    const s = reducer(createInitialState(), { type: 'addNote', name: '  Dish soap ' });
    const added = s.items[s.items.length - 1];
    expect(added).toEqual({ id: 'note-dish-soap-1', name: 'Dish soap', kind: 'soap', source: 'My notes', purchases: [] });
    expect(s.noteCounter).toBe(1);
  });

  test('addNote ignores empty names', () => {
    const before = createInitialState();
    expect(reducer(before, { type: 'addNote', name: '   ' })).toBe(before);
  });

  test('addNote ignores a case-insensitive duplicate of an existing item', () => {
    const before = createInitialState();
    expect(reducer(before, { type: 'addNote', name: ' diet COKE ' })).toBe(before);
    const once = reducer(before, { type: 'addNote', name: 'Bulbs' });
    expect(reducer(once, { type: 'addNote', name: 'bulbs' })).toBe(once);
  });

  test('dismissForWalk dismisses the current walk', () => {
    const s = reducer(createInitialState(), { type: 'dismissForWalk' });
    expect(s.dismissedWalkId).toBe('walk-demo-1');
  });

  test('neverSuggestItem remembers the item once', () => {
    let s = reducer(createInitialState(), { type: 'neverSuggestItem', itemId: 'diet-coke' });
    s = reducer(s, { type: 'neverSuggestItem', itemId: 'diet-coke' });
    expect(s.neverSuggest).toEqual(['diet-coke']);
  });

  test('pickUp resets the refill clock and dismisses this walk', () => {
    const before = createInitialState();
    const s = reducer(before, { type: 'pickUp', itemId: 'diet-coke' });
    expect(coke(s).purchases[coke(s).purchases.length - 1]).toBe(DEMO_TODAY);
    expect(daysSinceLast(coke(s), s.today)).toBe(0);
    expect(s.lastPickedUp).toBe('diet-coke');
    expect(s.dismissedWalkId).toBe('walk-demo-1');
    expect(coke(before).purchases).toHaveLength(4); // input not mutated
  });

  test('pickUp counts a small win for the week and the month', () => {
    const s = reducer(createInitialState(), { type: 'pickUp', itemId: 'diet-coke' });
    expect(s.weekWins).toEqual({ deliveriesSkipped: 3, feesAvoided: 90, walkingMinutes: 11 });
    expect(s.monthWins).toMatchObject({ deliveriesSkipped: 8, feesAvoided: 240, walkingMinutes: 48 });
    expect(s.monthWins.topItems[0]).toEqual({ itemId: 'diet-coke', count: 5 });
  });

  test('pickUp adds an item that was not a top item yet', () => {
    const s = reducer(createInitialState(), { type: 'pickUp', itemId: 'bread' });
    expect(s.monthWins.topItems).toContainEqual({ itemId: 'bread', count: 1 });
  });

  test('pickUp of an unknown item changes nothing', () => {
    const before = createInitialState();
    expect(reducer(before, { type: 'pickUp', itemId: 'nope' })).toBe(before);
  });

  test('setPhoto and completeOnboarding', () => {
    let s = reducer(createInitialState(), { type: 'setPhoto', uri: 'file:///p.jpg' });
    expect(s.photoUri).toBe('file:///p.jpg');
    s = reducer(s, { type: 'setPhoto', uri: null });
    expect(s.photoUri).toBeNull();
    s = reducer(s, { type: 'completeOnboarding' });
    expect(s.onboarded).toBe(true);
  });

  test('setSource switches one order-history source', () => {
    const s = reducer(createInitialState(), { type: 'setSource', id: 'zepto', on: false });
    expect(s.sources).toEqual({ blinkit: true, instamart: true, zepto: false });
  });

  test('setSettings merges a patch, including part of quiet hours', () => {
    let s = reducer(createInitialState(), { type: 'setSettings', patch: { maxDetourMinutes: 5 } });
    s = reducer(s, { type: 'setSettings', patch: { quietHours: { enabled: false } } });
    expect(s.settings).toEqual({
      maxDetourMinutes: 5,
      oneNudgePerWalk: true,
      quietHours: { enabled: false, from: '9:30 PM', to: '8:00 AM' },
    });
  });

  test('replayDemoWalk restores the sample walk but keeps what the user set up', () => {
    let s = createInitialState();
    s = reducer(s, { type: 'completeOnboarding' });
    s = reducer(s, { type: 'addNote', name: 'Bulbs' });
    s = reducer(s, { type: 'setSource', id: 'blinkit', on: false });
    s = reducer(s, { type: 'setSettings', patch: { maxDetourMinutes: 7 } });
    s = reducer(s, { type: 'pickUp', itemId: 'diet-coke' });
    s = reducer(s, { type: 'neverSuggestItem', itemId: 'eggs' });
    s = reducer(s, { type: 'setPhoto', uri: 'file:///p.jpg' });
    s = reducer(s, { type: 'replayDemoWalk' });

    expect(coke(s)).toEqual(sampleItems[0]);
    expect(s.items.map((i) => i.name)).toEqual([...sampleItems.map((i) => i.name), 'Bulbs']);
    expect(s.dismissedWalkId).toBeNull();
    expect(s.neverSuggest).toEqual([]);
    expect(s.lastPickedUp).toBeNull();
    expect(s.photoUri).toBeNull();
    expect(s.weekWins).toEqual(weekWins);
    expect(s.monthWins).toEqual(monthWins);
    expect(s.onboarded).toBe(true);
    expect(s.sources.blinkit).toBe(false);
    expect(s.settings.maxDetourMinutes).toBe(7);
  });
});

describe('selectNudge', () => {
  test('nudges Diet Coke at Village Hyper Market by default', () => {
    const n = selectNudge(createInitialState());
    expect(n?.item.name).toBe('Diet Coke');
    expect(n?.shop.name).toBe('Village Hyper Market');
  });

  test('is null once this walk is dismissed, but not for a different walk', () => {
    expect(selectNudge(createInitialState({ dismissedWalkId: 'walk-demo-1' }))).toBeNull();
    expect(selectNudge(createInitialState({ dismissedWalkId: 'an-older-walk' }))).not.toBeNull();
  });

  test('is null for a never-suggest item', () => {
    expect(selectNudge(createInitialState({ neverSuggest: ['diet-coke'] }))).toBeNull();
  });

  test('is null when the item is fine or missing', () => {
    const fineCoke = { ...sampleItems[0], purchases: ['2026-11-20', '2026-11-25'] };
    expect(selectNudge(createInitialState({ items: [fineCoke] }))).toBeNull();
    expect(selectNudge(createInitialState({ items: sampleItems.filter((i) => i.id !== 'diet-coke') }))).toBeNull();
  });

  test('nudges a due-soon item too', () => {
    const s = createInitialState({ nudge: { ...sampleNudge, itemId: 'eggs' } });
    expect(selectNudge(s)?.item.name).toBe('Eggs');
  });
});

describe('createStore', () => {
  test('dispatch updates state and notifies subscribers until they unsubscribe', () => {
    const store = createStore(createInitialState());
    const listener = jest.fn();
    const unsubscribe = store.subscribe(listener);
    store.dispatch({ type: 'dismissForWalk' });
    expect(store.getState().dismissedWalkId).toBe('walk-demo-1');
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    store.dispatch({ type: 'completeOnboarding' });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  test('a no-op action does not notify', () => {
    const store = createStore();
    const listener = jest.fn();
    store.subscribe(listener);
    store.dispatch({ type: 'addNote', name: ' ' });
    expect(listener).not.toHaveBeenCalled();
  });
});
